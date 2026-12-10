# Hide the Rolodex on the run crew page

Status: built on `feat/hide-rolodex`. Not pushed. Requested by Raj on 10 December 2026.

Raj asked to remove the Rolodex section from `/run`: its title ("Photobooth"), its intro ("Proof of recent stooopidities") and the photo cards. The orange "Follow @stooopidcrew" button below it stays. Nothing is deleted, so it can come back later.

## Change

A `SHOW_ROLODEX` flag, set to `false`, hides the Rolodex. Set it to `true` in both files to restore everything.

- `app/run/page.tsx`: the photos section's `<h2>` title and intro paragraph render only when `SHOW_ROLODEX` is true. The section wrapper (`id="photos"`, `data-run-section="4"`) stays, so the duck's section tracking is unchanged, and it now holds only the Follow button.
- `components/run/Rolodex.tsx`: the loading indicator, photo stack, dots, "n / 5" counter and previous/next buttons render only when `SHOW_ROLODEX` is true. The "no photos" fallback card is also skipped while hidden. The Follow button at the bottom always renders.

A JSX comment was not used because commenting the markup out leaves the hooks and handlers it uses unused, which gives 11 lint warnings. The flag keeps lint clean and the restore is a two-line change.

The Rolodex component file and the photo data in `data/run.ts` are unchanged. The footer's Instagram icon is unchanged.
