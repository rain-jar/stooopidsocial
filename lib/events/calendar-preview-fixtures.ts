import type { CommunityEvent } from "@/data/events";

/** Fixed "now" for calendar screenshots: Wednesday, 2 Dec 2026, noon ET. */
export const CALENDAR_PREVIEW_NOW = "2026-12-02T12:00:00-05:00";

const sundayDates = [
  "2026-12-06",
  "2026-12-13",
  "2026-12-20",
  "2026-12-27",
  "2027-01-03",
  "2027-01-10",
  "2027-01-17",
  "2027-01-24",
  "2027-01-31",
];

function event(partial: CommunityEvent): CommunityEvent {
  return partial;
}

export const calendarPreviewEvents: CommunityEvent[] = [
  ...sundayDates.map((date) =>
    event({
      id: `sunday-run-${date}`,
      slug: `stooopid-sunday-run-${date}`,
      name: "Stooopid Sunday Run",
      description: "Fixture weekly run for the calendar preview.",
      startsAt: `${date}T10:00:00-05:00`,
      endsAt: `${date}T11:30:00-05:00`,
      timezone: "America/Toronto",
      venue: "Café Tranquille",
      artwork: "run",
      organizerType: "member",
      organizerName: "Run Crew",
      recurrenceFrequency: "weekly",
      recurrenceWeekdays: [0],
    }),
  ),
  event({
    id: "photo-walk-2026-12-08",
    slug: "community-photo-walk-2026-12-08",
    name: "Community Photo Walk",
    description: "A one-off walk inside the first two-week window.",
    startsAt: "2026-12-08T13:00:00-05:00",
    endsAt: "2026-12-08T16:00:00-05:00",
    timezone: "America/Toronto",
    venue: "Côte-des-Neiges metro station",
    artwork: "photo",
    organizerType: "shared",
    organizerName: "Maya",
  }),
  event({
    id: "new-year-social-2027-01-09",
    slug: "new-year-social-2027-01-09",
    name: "New Year Social",
    description: "A one-off that appears after the first More events click.",
    startsAt: "2027-01-09T18:00:00-05:00",
    endsAt: "2027-01-09T21:00:00-05:00",
    timezone: "America/Toronto",
    venue: "Espace des fins",
    artwork: "dance",
  }),
  event({
    id: "spring-picnic-2027-03-14",
    slug: "spring-picnic-2027-03-14",
    name: "Spring Picnic",
    description: "A far-out one-off that stays hidden after the first click.",
    startsAt: "2027-03-14T16:00:00-04:00",
    endsAt: "2027-03-14T19:00:00-04:00",
    timezone: "America/Toronto",
    venue: "Mount Royal lookout",
    artwork: "birthday",
  }),
];
