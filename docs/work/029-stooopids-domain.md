# Move the site to stooopids.com

Status: discovery done and code change committed on `feat/stooopids-domain`. Not pushed. Raj bought stooopids.com and asked on 9 December 2026 at about 8:13 AM ET to consolidate everything under it. Push, merge and deploy need his separate OK.

Goal: `https://stooopids.com/` serves the calendar, `/run` the run crew page, and `/skate/` the Stooopid Gliders site (proxied to `https://stooopids.github.io/stooopidgliders/`). It stays on Raj's personal Vercel project `stooopidsocial` (team `raj-nairs-projects`), deployed from `rain-jar/stooopidsocial`. The only link between the community `stooopids` accounts and Raj's personal accounts is the domain's DNS pointing at Vercel.

## Discovery

### Domain

- Registrar: Cloudflare, Inc. Registered 9 December 2026 at 8:12 AM ET, expires 9 December 2027. Status: client transfer prohibited.
- Nameservers: `micah.ns.cloudflare.com`, `rosemary.ns.cloudflare.com` (Cloudflare DNS).
- Current records: no A or AAAA for `@`; `www.stooopids.com` does not exist (NXDOMAIN); no CAA records. The domain serves nothing yet.

### Vercel

- The Vercel CLI on the Mac is logged in as `rain-jar`, and `.vercel/` is linked to project `stooopidsocial` (remote `origin`).
- `stooopids.com` and `www.stooopids.com` are now added to project `stooopidsocial` (see below).
- Vercel reports both as "invalid configuration" until the DNS records below exist. Vercel's recommended records:
  - `@`: CNAME `201f42382fd7f26a.vercel-dns-017.com.` (rank 1), or A `216.198.79.1` and `64.29.17.1` (rank 1 IPv4), or A `76.76.21.21` (rank 2).
  - `www`: CNAME `201f42382fd7f26a.vercel-dns-017.com.` (rank 1), or `cname.vercel-dns.com.` (rank 2).
  - Vercel also lists its own nameservers (`ns1/ns2.vercel-dns.com`). Do not switch nameservers: that would move DNS away from Cloudflare.

### Code

- The only hardcoded site URL in code is `metadataBase` in `app/layout.tsx` (`https://stooopidsocial.vercel.app`). It only affects absolute URLs in metadata, today the `og:image` URL.
- No sitemap, robots file, canonical link or `NEXT_PUBLIC_SITE_URL`-style env var exists.
- Same-origin checks for event submission and the links admin compare the `Origin` header with the request's own origin, so they work on any host.
- The admin session cookie has no `domain` attribute, so it is host-only and works on the new host. Admins log in again on stooopids.com.
- Turnstile: the server checks that the token's hostname equals the request hostname (`lib/events/submission-security.ts`). So the Turnstile widget's hostname list in the Cloudflare dashboard must include `stooopids.com` and `www.stooopids.com`, or event submissions from the new domain will fail.
- Supabase: used for data and signed image uploads, with no Supabase Auth sign-in and no OAuth. Nothing in code is tied to a hostname. Browser uploads go straight to Supabase Storage; Supabase Storage allows cross-origin requests by default. Worth a quick test of an image upload from stooopids.com.

### Skate repo (stooopids/stooopidgliders, read-only)

`index.html` links back to the old URL twice:
- line 35, the top-nav "More Stooopidities ↗" link: `href="https://stooopidsocial.vercel.app/"`
- line 123, the "Follow us" list "Stooopid Social Hub" link: `href="https://stooopidsocial.vercel.app/"` with the small text `stooopidsocial.vercel.app`

## Code change

- `app/layout.tsx`: `metadataBase` is now `https://stooopids.com`, so share previews use `https://stooopids.com/opengraph-image.png`. `stooopidsocial.vercel.app` keeps serving the same deployment.

## Host redirects (proposed, not built)

Redirect `stooopidsocial.vercel.app` and `www.stooopids.com` to `https://stooopids.com` with a 308, keeping the path and query. Options:
1. Vercel project domain setting: set `www.stooopids.com` to redirect to `stooopids.com` (`vercel domains add www.stooopids.com stooopidsocial --redirect stooopids.com --redirect-status-code 308`). This does not touch code.
2. `proxy.ts`: if the request host is `www.stooopids.com` or `stooopidsocial.vercel.app`, 308 to `https://stooopids.com` plus the path. Must run before the `/skate` trailing-slash logic and only for those two hosts, so `/skate/` on stooopids.com is untouched and there is no loop. Preview deployments (`*-raj-nairs-projects.vercel.app`) must not be redirected.

Do this only after stooopids.com serves the site over HTTPS.

## DNS records Raj adds in Cloudflare (stooopids.com zone, DNS only / grey cloud)

| Type | Name | Value | Proxy |
|---|---|---|---|
| A | @ | 76.76.21.21 | DNS only |
| CNAME | www | cname.vercel-dns.com | DNS only |

These are Vercel's generally documented records and match Vercel's rank-2 recommendations. Vercel's rank-1 recommendation is a project-specific CNAME `201f42382fd7f26a.vercel-dns-017.com` for both `@` and `www`; Cloudflare supports CNAME flattening at the apex. Either works.

## Skate repo edit needed (not made)

In `stooopids/stooopidgliders` `index.html`, change both `https://stooopidsocial.vercel.app/` links (lines 35 and 123) to `https://stooopids.com/`, and the small text `stooopidsocial.vercel.app` to `stooopids.com`. Because `/skate/` is proxied, that page is served from stooopids.com too, and GitHub Pages caches for about 10 minutes.

## Host redirects (built 9 December 2026, approved by Raj at 8:31 AM ET)

Raj wants every link to the skating page to land on stooopids.com/skate/. `proxy.ts` now sends a 308 from the exact hosts `stooopidsocial.vercel.app` and `www.stooopids.com` to `https://stooopids.com` with the same path and query. It runs before the `/skate` trailing-slash logic, so `vercel.app/skate/` goes to `stooopids.com/skate/` in one hop; `vercel.app/skate` goes to `stooopids.com/skate`, which then goes to `/skate/`. Preview deployments and localhost are not redirected, and `stooopids.com` never redirects to itself, so there is no loop. `/api/*` is excluded so API requests, including POSTs, are served on whichever host they were sent to.

The site's own "Ice Skate" header links are relative (`/skate/`), so they follow whichever host the visitor is on; after this redirect that is always stooopids.com.
