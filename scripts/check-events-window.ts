import {
  calendarWindowEnd,
  endOfEasternWeek,
  easternCalendarDate,
  formatRecurrenceLine,
  listVisibleUpcomingEvents,
} from "../lib/event-date";
import type { CommunityEvent } from "../data/events";
import { calendarPreviewEvents } from "../lib/events/calendar-preview-fixtures";

const now = new Date("2026-12-02T12:00:00-05:00");

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

function names(events: CommunityEvent[]) {
  return events.map((event) => `${easternCalendarDate(event.startsAt)} ${event.name}`).join(" | ");
}

// Wednesday 2 Dec 2026: this week ends Sunday 6 Dec.
assert(endOfEasternWeek(now) === "2026-12-06", `end of week is ${endOfEasternWeek(now)}`);
assert(calendarWindowEnd(now) === "2026-12-06", `initial window end is ${calendarWindowEnd(now)}`);
assert(calendarWindowEnd(now, 1) === "2026-12-20", `one-click window end is ${calendarWindowEnd(now, 1)}`);
assert(calendarWindowEnd(now, 2) === "2027-01-03", `two-click window end is ${calendarWindowEnd(now, 2)}`);

// Every weekday of one Toronto week ends on the same Sunday (Sun 6 Dec through Sat 12 Dec).
for (const [day, expected] of [
  ["2026-12-06", "2026-12-06"],
  ["2026-12-07", "2026-12-13"],
  ["2026-12-09", "2026-12-13"],
  ["2026-12-12", "2026-12-13"],
] as const) {
  const at = new Date(`${day}T12:00:00-05:00`);
  assert(endOfEasternWeek(at) === expected, `${day} week should end ${expected}, got ${endOfEasternWeek(at)}`);
}
// Late Saturday night in Toronto (still Saturday locally, Sunday in UTC).
assert(endOfEasternWeek(new Date("2026-12-13T03:30:00Z")) === "2026-12-13", "Saturday 10:30 PM ET belongs to the week ending Sunday 13 Dec");

const initial = listVisibleUpcomingEvents(calendarPreviewEvents, now, 0);
assert(
  names(initial.visible) ===
    "2026-12-06 Stooopid Sunday Run",
  `initial visible: ${names(initial.visible)}`,
);
assert(initial.hasMore, "initial list should have more events");
assert(
  !initial.visible.some((event) => event.slug === "spring-picnic-2027-03-14"),
  "far-out picnic must stay hidden initially",
);

const afterClick = listVisibleUpcomingEvents(calendarPreviewEvents, now, 1);
assert(afterClick.windowEnd === "2026-12-20", `one click should end on 2026-12-20, got ${afterClick.windowEnd}`);
assert(
  names(afterClick.visible) ===
    "2026-12-06 Stooopid Sunday Run | 2026-12-08 Community Photo Walk | 2026-12-13 Stooopid Sunday Run | 2026-12-20 Stooopid Sunday Run",
  `after one click: ${names(afterClick.visible)}`,
);
const afterTwoClicks = listVisibleUpcomingEvents(calendarPreviewEvents, now, 2);
assert(afterTwoClicks.windowEnd === "2027-01-03", `two clicks should end on 2027-01-03, got ${afterTwoClicks.windowEnd}`);
assert(
  afterTwoClicks.visible.some((event) => event.startsAt.startsWith("2027-01-03")) &&
    !afterTwoClicks.visible.some((event) => event.slug === "new-year-social-2027-01-09"),
  "two clicks should reach Jan 3 but not the Jan 9 New Year Social",
);

// Wednesday 9 Dec 2026 (today): default view is today through Sunday 13 Dec.
const today = new Date("2026-12-09T12:00:00-05:00");
const todayView = listVisibleUpcomingEvents(calendarPreviewEvents, today, 0);
assert(todayView.windowEnd === "2026-12-13", `today view should end on 2026-12-13, got ${todayView.windowEnd}`);
assert(
  names(todayView.visible) === "2026-12-13 Stooopid Sunday Run",
  `today view: ${names(todayView.visible)}`,
);
// Sunday 13 Dec 2026: the week is just today, and that Sunday's events are included.
const sunday = new Date("2026-12-13T08:00:00-05:00");
const sundayView = listVisibleUpcomingEvents(calendarPreviewEvents, sunday, 0);
assert(sundayView.windowEnd === "2026-12-13", `Sunday view should end on 2026-12-13, got ${sundayView.windowEnd}`);
assert(
  sundayView.visible.some((event) => event.slug === "stooopid-sunday-run-2026-12-13"),
  "a Sunday's own events must be in the default view",
);
assert(
  !afterClick.visible.some((event) => event.slug === "spring-picnic-2027-03-14"),
  "far-out picnic must stay hidden after one click",
);
assert(afterClick.hasMore, "button should remain after the first click");

const lateOnly: CommunityEvent[] = calendarPreviewEvents.filter((event) =>
  ["new-year-social-2027-01-09", "spring-picnic-2027-03-14"].includes(event.slug),
).concat({
  id: "april-party",
  slug: "april-party-2027-04-10",
  name: "April Party",
  description: "Fallback fixture.",
  startsAt: "2027-04-10T18:00:00-04:00",
  timezone: "America/Toronto",
  venue: "Café Tranquille",
  artwork: "dance",
}, {
  id: "may-party",
  slug: "may-party-2027-05-08",
  name: "May Party",
  description: "Fallback fixture.",
  startsAt: "2027-05-08T18:00:00-04:00",
  timezone: "America/Toronto",
  venue: "Café Tranquille",
  artwork: "dance",
});
const emptyWindow = listVisibleUpcomingEvents(lateOnly, now, 0);
assert(emptyWindow.visible.length === 3, `empty window should show 3 events, got ${emptyWindow.visible.length}`);
assert(emptyWindow.visible[0].slug === "new-year-social-2027-01-09", "fallback should start with the next upcoming event");
assert(emptyWindow.hasMore, "fallback list should still offer more events");

const boundary: CommunityEvent[] = [
  {
    id: "on-end",
    slug: "on-end",
    name: "On the last day",
    description: "x",
    startsAt: "2026-12-06T23:00:00-05:00",
    timezone: "America/Toronto",
    venue: "x",
    artwork: "photo",
  },
  {
    id: "after-end",
    slug: "after-end",
    name: "The next day",
    description: "x",
    startsAt: "2026-12-07T00:30:00-05:00",
    timezone: "America/Toronto",
    venue: "x",
    artwork: "photo",
  },
];
const inclusive = listVisibleUpcomingEvents(boundary, now, 0);
assert(inclusive.visible.map((event) => event.id).join(",") === "on-end", `inclusive window: ${names(inclusive.visible)}`);
assert(inclusive.hasMore, "the day after the window should leave the button visible");

assert(formatRecurrenceLine({ recurrenceFrequency: "weekly", recurrenceWeekdays: [0] }) === "Repeats every Sunday", "weekly Sunday line");
assert(formatRecurrenceLine({ recurrenceFrequency: "biweekly", recurrenceWeekdays: [0] }) === "Repeats every other Sunday", "biweekly line");
assert(formatRecurrenceLine({ recurrenceFrequency: "monthly" }) === "Repeats monthly", "monthly line");
assert(
  formatRecurrenceLine({ recurrenceFrequency: "weekly", recurrenceWeekdays: [0, 3] }) ===
    "Repeats every Sunday and Wednesday",
  "multi-day weekly line",
);

console.log("events-window checks passed");
