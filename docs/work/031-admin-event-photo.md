# Change an event photo from the admin page

Status: built on `feat/admin-event-photo`. Not pushed. Requested by Raj on 10 December 2026.

Raj asked for a way to change the picture for each event on the admin "Manage events" page (`/links/manage/events`).

## How the admin uses it

1. Open an event in Manage events.
2. Under the current photo (or where it would be) there is a **Change photo** picker, or **Add photo** if the event has none.
3. Pick a JPEG, PNG, or WebP file (up to 15 MB). A preview and an **Image description** box appear. The description is prefilled with the current one.
4. Click **Save new photo** (or **Save photo**). The page refreshes and shows the new photo. **Cancel** clears the selection.

## How it works

It reuses the public submission upload path, so there is no migration, new bucket, or new env var.

1. The browser shrinks the image and converts it to WebP (longest edge 2,400 px, up to 5 MB), using the same code path idea as the submission form (`lib/events/client-image.ts`; the submission dialog keeps its own copy).
2. `POST /links/manage/events/photo` with `step: "prepare"` checks the admin session, same origin and CSRF token, then returns a Supabase signed upload URL for `submissions/<event id>/<random>.webp` in the private `event-images` bucket. The folder must be the event's id because of the `events.image_path` check constraint.
3. The browser uploads the WebP straight to Supabase with that signed URL.
4. `POST /links/manage/events/photo` with `step: "commit"` checks admin again, checks the path belongs to this event, downloads the file and checks it really is an image, then sets `events.image_path` (and `image_alt`). If the event had no description, the event name is used, because an image requires a description.
5. The old file is deleted from storage after the row points at the new one. If the update fails, the new file is deleted instead.

The route lives under `/links/manage/` on purpose: the admin session cookie is scoped to `path: "/links/manage"`, so it is not sent to `/api/*`.

The public image URL includes a hash of the storage path, so a new photo gets a new URL and is not served from cache.

## Files

- `app/links/manage/events/photo/route.ts` (new)
- `components/events/AdminEventPhotoForm.tsx` (new)
- `lib/events/client-image.ts` (new)
- `components/events/ManagedEventList.tsx` (adds the form to each event)

## Not included

- Removing a photo without replacing it. Rejecting an event still removes its image, as before.
