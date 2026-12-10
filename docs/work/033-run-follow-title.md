# Add a title to the Follow section on the run page

Status: built on `feat/run-follow-title`. Not pushed. Requested by Raj on 10 December 2026.

Since the Rolodex was hidden (doc 030), the last section of `/run` held only the "Follow @stooopidcrew" button, with no heading. Raj said the button looked unstructured.

## Change

`app/run/page.tsx` only:

- While the Rolodex is hidden (`SHOW_ROLODEX = false`), a new heading **"Follow Stooopid Run Crew"** appears above the button. It uses the same classes as the other run section headings (`text-3xl font-bold tracking-tight`).
- The button wrapper gets `mt-6`, the same gap the pacing section uses between its text and its button.
- The section's `aria-labelledby` points at the new heading (`run-follow-title`) while the Rolodex is hidden, and at the Rolodex heading (`run-photos-title`) when it is shown.

If `SHOW_ROLODEX` is set back to `true` in both files, the new heading is not rendered, so the restored Rolodex keeps its own "Photobooth" title without a second heading. The hidden Rolodex code and flag are unchanged.
