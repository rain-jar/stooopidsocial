import {
  addCalendarMonths,
  calendarWindowEnd,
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

assert(calendarWindowEnd(now) === "2026-12-16", `initial window end is ${calendarWindowEnd(now)}`);
assert(calendarWindowEnd(now, 1) === "2027-01-16", `one-month window end is ${calendarWindowEnd(now, 1)}`);
assert(addCalendarMonths("2026-12-16", 1) === "2027-01-16", "Dec 16 plus one month is Jan 16");
assert(addCalendarMonths("2027-01-31", 1) === "2027-02-28", "end-of-month month add should clamp");

const initial = listVisibleUpcomingEvents(calendarPreviewEvents, now, 0);
assert(
  names(initial.visible) ===
    "2026-12-06 Stooopid Sunday Run | 2026-12-08 Community Photo Walk | 2026-12-13 Stooopid Sunday Run",
  `initial visible: ${names(initial.visible)}`,
);
assert(initial.hasMore, "initial list should have more events");
assert(
  !initial.visible.some((event) => event.slug === "spring-picnic-2027-03-14"),
  "far-out picnic must stay hidden initially",
);

const afterClick = listVisibleUpcomingEvents(calendarPreviewEvents, now, 1);
assert(
  afterClick.visible.some((event) => event.slug === "new-year-social-2027-01-09"),
  "New Year Social should appear after one month",
);
assert(
  afterClick.visible.some((event) => event.startsAt.startsWith("2026-12-20")),
  "later Sunday runs should appear after one month",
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
    startsAt: "2026-12-16T23:00:00-05:00",
    timezone: "America/Toronto",
    venue: "x",
    artwork: "photo",
  },
  {
    id: "after-end",
    slug: "after-end",
    name: "The next day",
    description: "x",
    startsAt: "2026-12-17T00:30:00-05:00",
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
