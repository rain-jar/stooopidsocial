# Fix broken event photos on the Manage events admin page

Status: built on `fix/admin-image`. Not pushed. Reported by Raj on 10 December 2026.

On `/links/manage/events`, every event's photo showed as a broken image (broken-image icon plus the alt text in a large empty frame).

## Cause

The admin list loaded each photo from `/api/admin/event-images/<id>`. That route only serves a photo when the request carries the admin session cookie.

The admin session cookie is limited to `path: "/links/manage"` (`lib/links/auth.ts`, unchanged since the links hub was added on 24 October). Browsers only send a cookie to URLs under its path, so they never send it to `/api/*`. The image request arrived without the cookie and got a 403, which the browser shows as a broken image.

PR #17 (26 November) fixed a different cause of the same symptom: `next/image` optimization fetched the route on the server without cookies. It added `unoptimized`, so the browser loads the image directly, but the browser still does not send the `/links/manage` cookie to `/api/*`.

It was not caused by PR #24 (change photo). That PR did not touch the image URL. The public site is unaffected: its photos come from `/api/event-images/<slug>/<version>`, which needs no login, and those return 200 on prod.

## Fix

- New route `app/links/manage/events/image/[id]/route.ts`: the same code and the same admin check as `/api/admin/event-images/[id]`, but under `/links/manage/`, so the cookie is sent.
- `components/events/ManagedEventList.tsx`: the admin list now uses `/links/manage/events/image/<id>`. Preview fixtures that use a public `/...` path are unchanged.
- New `components/events/AdminEventImage.tsx`: if a photo still fails to load, the large empty frame is replaced by a one-line "Photo could not be loaded." note.

The old `/api/admin/event-images/[id]` route is left in place; nothing else uses it.

No database, storage, or env changes. The cookie scope is unchanged.
