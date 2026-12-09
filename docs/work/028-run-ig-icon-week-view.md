# Run page Instagram icon and this-week calendar view

Status: built on `feat/run-ig-icon-week-view`. Not pushed. Requested by Raj on 9 December 2026 at 7:47 AM ET; push, merge and deploy need his separate OK.

## Run crew page (/run)

- `components/run/RunFooter.tsx` — the "Follow @stooopidcrew" text link in the footer is now an inline Instagram icon (the existing `LinkIcon` SVG, no third-party script or icon font). Same href (`https://www.instagram.com/stooopidcrew/`), same `target="_blank"` and `rel="noopener noreferrer"`. Accessible name: `aria-label="Stooopid Run Crew on Instagram"`. 44px round tap target, cream glyph on the navy footer.
- `components/run/Rolodex.tsx` — the mobile Rolodex used to add a "Follow @stooopidcrew" card after the last photo (6 dots instead of 5). That card is removed, so the deck is photos only on every screen size. Desktop never had the card. The dots, counter and previous/next now count only photos (5). The separate orange "Follow @stooopidcrew" button under the Rolodex controls is unchanged.

## Calendar (homepage events board)

- `lib/event-date.ts` — the default window was today through today + 14 days. It is now today through the Sunday that ends the current week in America/Toronto. On a Sunday that is just today, and that Sunday's events are included. Each **More events** click now adds 14 days (it used to add one calendar month). The button still hides when nothing is left, the empty-window fallback (next 3 events) is unchanged, and `?event=` deep links still resolve against the full list.
- `components/events/EventGrid.tsx` — state renamed from `extraMonths` to `extraFortnights`.
- `scripts/check-events-window.ts` — updated for the week window and the 14-day step; adds checks for each weekday, a late Saturday night in Toronto, today (Wed 9 Dec 2026) and a Sunday.

## Add your event modal

- `components/events/EventSubmissionDialog.tsx` — "Submit the details below. Every event is reviewed before it appears publicly." becomes "Fill in the details below and it'll be on the community board very soon." (wording chosen by Raj).
