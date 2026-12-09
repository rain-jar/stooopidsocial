import type { CommunityEvent } from "@/data/events";

export const EASTERN_TIME_ZONE = "America/Toronto";

function formatter(
  timezone: string,
  options: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    ...options,
  });
}

export function formatDateBadge(event: CommunityEvent) {
  const date = new Date(event.startsAt);
  return {
    month: formatter(event.timezone, { month: "short" })
      .format(date)
      .toUpperCase(),
    day: formatter(event.timezone, { day: "2-digit" }).format(date),
  };
}

export function formatCardDayAndTime(event: CommunityEvent) {
  const date = new Date(event.startsAt);
  const day = formatter(event.timezone, { weekday: "long" }).format(date);
  const start = formatter(event.timezone, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  if (!event.endsAt) {
    return `${day} · ${start}`;
  }

  const end = formatter(event.timezone, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.endsAt));
  return `${day} · ${start}–${end}`;
}

export function formatEventDate(event: CommunityEvent) {
  return formatter(event.timezone, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(event.startsAt));
}

export function formatEventTime(event: CommunityEvent, timezone = event.timezone) {
  const start = formatter(timezone, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.startsAt));

  if (!event.endsAt) {
    return start;
  }

  const end = formatter(timezone, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.endsAt));
  return `${start}–${end}`;
}

export function formatVisitorDateTime(event: CommunityEvent, timezone: string) {
  return formatter(timezone, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(event.startsAt));
}

export function isEventPast(event: CommunityEvent, now: Date) {
  const comparisonDate = new Date(event.endsAt ?? event.startsAt);
  return comparisonDate.getTime() < now.getTime();
}

export function easternCalendarDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EASTERN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function utcDateFromCalendarDay(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function calendarDayFromUtc(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addCalendarDays(date: string, days: number) {
  const value = utcDateFromCalendarDay(date);
  value.setUTCDate(value.getUTCDate() + days);
  return calendarDayFromUtc(value);
}

export function addCalendarMonths(date: string, months: number) {
  const value = utcDateFromCalendarDay(date);
  const day = value.getUTCDate();
  value.setUTCDate(1);
  value.setUTCMonth(value.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + 1, 0)).getUTCDate();
  value.setUTCDate(Math.min(day, lastDay));
  return calendarDayFromUtc(value);
}

/** Days from a Toronto calendar date to the Sunday that ends its week (0 when the date is a Sunday). */
function daysUntilSunday(date: string) {
  return (7 - utcDateFromCalendarDay(date).getUTCDay()) % 7;
}

/** The Sunday that ends the current Toronto week. On a Sunday this is today. */
export function endOfEasternWeek(now: Date) {
  const today = easternCalendarDate(now);
  return addCalendarDays(today, daysUntilSunday(today));
}

/**
 * End of the visible calendar window. The default window runs from today through
 * the Sunday that ends this week. Each "More events" click adds two weeks (14 days).
 */
export function calendarWindowEnd(now: Date, extraFortnights = 0) {
  return addCalendarDays(endOfEasternWeek(now), 14 * extraFortnights);
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function weekdayList(weekdays?: number[]) {
  const names = [...new Set(weekdays ?? [])]
    .filter((value) => Number.isInteger(value) && value >= 0 && value <= 6)
    .sort((first, second) => first - second)
    .map((value) => WEEKDAYS[value]);
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function formatRecurrenceLine(
  event: Pick<CommunityEvent, "recurrenceFrequency" | "recurrenceWeekdays">,
) {
  const frequency = event.recurrenceFrequency;
  if (!frequency) return null;
  if (frequency === "monthly") return "Repeats monthly";
  const days = weekdayList(event.recurrenceWeekdays);
  if (!days) return frequency === "biweekly" ? "Repeats every other week" : "Repeats weekly";
  return frequency === "biweekly" ? `Repeats every other ${days}` : `Repeats every ${days}`;
}

export function listVisibleUpcomingEvents(
  events: CommunityEvent[],
  now: Date,
  extraFortnights = 0,
) {
  const upcoming = events
    .filter((event) => !isEventPast(event, now))
    .sort(
      (first, second) =>
        new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime(),
    );
  const windowEnd = calendarWindowEnd(now, extraFortnights);
  let visible = upcoming.filter((event) => easternCalendarDate(event.startsAt) <= windowEnd);
  if (visible.length === 0) visible = upcoming.slice(0, 3);
  const visibleIds = new Set(visible.map((event) => event.id));
  return {
    visible,
    hasMore: upcoming.some((event) => !visibleIds.has(event.id)),
    windowEnd,
  };
}
