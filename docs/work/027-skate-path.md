# Serve the skating site at /skate/

Status: built on `feat/skate-path`. Not pushed.

The Stooopid Gliders skating site lives on GitHub Pages at `https://stooopids.github.io/stooopidgliders/`. It is plain HTML with relative asset paths (`css/site.css`, `img/*.webp`, `js/*.js`), so it only works when the page URL ends in a slash. The goal is for `https://<domain>/skate/` to show that site, without changing the skate repo.

## Change

- `next.config.ts` — `skipTrailingSlashRedirect: true`, plus rewrites that proxy `/skate/` and `/skate/:path*` to `https://stooopids.github.io/stooopidgliders/` and `/:path*`.
- `proxy.ts` — new. Next's default trailing-slash redirect is off, so this puts it back for every path except the skate paths: a trailing slash is removed with a 308. It also sends `/skate` to `/skate/`.
- `components/layout/Header.tsx` and `components/run/RunHeader.tsx` — the "Ice Skate" nav item was a non-navigating "Coming soon" placeholder. It now links to `/skate/` in the same tab. No other links pointed at the GitHub Pages site.

## Why the proxy

With the default `trailingSlash: false`, Next redirects `/skate/` to `/skate`. The browser would then resolve `css/site.css` to `/css/site.css` on the main site, and the page would lose its styles and images. `skipTrailingSlashRedirect` stops that redirect globally, and `proxy.ts` restores the old behaviour everywhere except `/skate/...`.

## Gotchas

- GitHub Pages sends `cache-control: max-age=600`, so a change the skate team publishes can take up to about 10 minutes to appear under `/skate/`.
- The skating page's own "back to Stooopid Social" link still points at `stooopidsocial.vercel.app`. That is in the skate repo, which we are not changing.
- Neither site sets a Content-Security-Policy or frame headers, so the proxied page's Google Fonts and external links are unaffected.
