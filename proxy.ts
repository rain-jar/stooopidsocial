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

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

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
