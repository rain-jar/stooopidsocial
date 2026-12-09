import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// skipTrailingSlashRedirect is on so that "/skate/" can be proxied to the
// skating site. This proxy puts the old behaviour back everywhere else:
// trailing slashes are removed (308), and "/skate" itself goes to "/skate/".
//
// The redirect target is built with the standard URL class on purpose.
// NextURL remembers whether the incoming request had a trailing slash and
// re-applies that when it formats the redirect, which would undo the change.
function redirectToPath(request: NextRequest, pathname: string) {
  const target = new URL(request.url);
  target.pathname = pathname;
  return NextResponse.redirect(target, 308);
}

// Old hosts that permanently move to the canonical domain. Only these exact
// hosts are redirected: preview deployments (*.vercel.app) and localhost are not.
const REDIRECT_HOSTS = new Set(["stooopidsocial.vercel.app", "www.stooopids.com"]);
const CANONICAL_HOST = "stooopids.com";

function requestHost(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  return host.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Runs first so vercel.app/skate/ lands on stooopids.com/skate/ in one hop.
  // /api/* is left alone so API requests (including POSTs) are not redirected.
  if (REDIRECT_HOSTS.has(requestHost(request)) && !pathname.startsWith("/api/")) {
    const target = new URL(request.url);
    target.protocol = "https:";
    target.hostname = CANONICAL_HOST;
    target.port = "";
    return NextResponse.redirect(target, 308);
  }

  if (pathname === "/skate") {
    return redirectToPath(request, "/skate/");
  }

  if (pathname.startsWith("/skate/")) {
    return NextResponse.next();
  }

  if (pathname.length > 1 && pathname.endsWith("/")) {
    return redirectToPath(request, pathname.replace(/\/+$/, "") || "/");
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals only, so static files with a trailing slash are
  // still normalized the way Next did before.
  matcher: ["/((?!_next/).*)"],
};
