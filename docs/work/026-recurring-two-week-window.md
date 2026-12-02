# Calendar window and More events button

Status: approved to build, as revised 2 December 2026.

The homepage was showing every upcoming occurrence of a recurring event as its own card, up to 52 dates, which cluttered the board. Instead of hiding later dates, the calendar now opens on the next two weeks and a **More events** button at the bottom reveals another month of events with each click.

## How it works today

- The homepage (`app/page.tsx`) loads events with `getEvents()` in `lib/events/source.ts`. Live traffic uses `EVENTS_SOURCE=supabase`.
- `fetchApprovedEvents()` in `lib/events/repository.ts` loads approved parent rows, then every matching row in `event_occurrences`. One-off events become a single card. Recurring events become one card per occurrence.
- Occurrences are generated at submit/approve time by `generateEventOccurrences()` (weekly, biweekly, or monthly; at most 52 dates). The public read path does not re-expand the rule.
- `EventGrid` hides events that have already ended and otherwise shows every upcoming card in one flat list. There is no month navigation.
- Recurrence fields are loaded on the parent row but were not copied onto `CommunityEvent`, so the details popup had no "Repeats every …" line.
- `getEvents()` is only used by the homepage. The Run page, links hub, and admin events page do not use this list.

## Plan

- Load the full public event list on the server, as today. No new API. Reveal later dates in the client.
- The initial window is America/Toronto calendar dates from today through today plus 14 days, inclusive. This applies to every upcoming event, recurring and one-off.
- Each click on **More events** extends that window by one calendar month.
- Hide the button when no upcoming events remain beyond the current window.
- If the initial window is empty, show at least the next 3 upcoming events so the board is not blank.
- Shared links to far-out events (`?event=…`) still open their details, because the full list stays in memory even when a card is not yet visible.
- The details popup shows a short repeats line, for example "Repeats every Sunday", "Repeats every other Sunday", or "Repeats monthly".
- Stored occurrences, submit/approve behaviour, and the admin events page stay as they are.

## Files

- `lib/event-date.ts` — Toronto calendar-date helpers, the window, the visible-list function, and `formatRecurrenceLine`.
- `data/events.ts` — optional recurrence fields on `CommunityEvent`.
- `lib/events/repository.ts` — copy recurrence onto each public card and bump the cache key to `supabase-events-v4`.
- `components/events/EventGrid.tsx` — apply the window, render **More events**, keep deep-link lookup on the full list.
- `components/events/EventDetails.tsx` — render the repeats line under the date and time.
- `scripts/check-events-window.ts` — assertions for the window, month extension, the empty-window fallback, and one-off events.
- `lib/events/calendar-preview-fixtures.ts` and `app/events/preview/page.tsx` — gated fixture preview for screenshots (`EVENT_CALENDAR_PREVIEW=true`). 404 in production.

## Gotchas

- Filtering is client-side in `EventGrid`. Do not trim `event_occurrences` in the public repository, or far-out deep links would break.
- The "next upcoming occurrence" exception from the first draft is replaced by the empty-window fallback of 3 events and the **More events** button.
- The Google Sheet fallback does not expand recurrence into occurrence rows, so a long series is not an issue there. One-off Sheet events still use the same two-week window and button.
- Do not apply the window to the admin list.
- The fixture preview must stay off in production.

## Effort

Small. About an hour, including a short test script and phone/desktop screenshots of the initial board and the board after one click.
