"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CommunityEvent } from "@/data/events";
import { listVisibleUpcomingEvents } from "@/lib/event-date";
import EventCard from "./EventCard";
import EventModal from "./EventModal";

type EventGridProps = {
  events: CommunityEvent[];
  renderedAt: string;
  freezeTime?: boolean;
};

export function EventGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      aria-label="Loading events"
      aria-busy="true"
      className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="board-state aspect-[4/3] min-h-[250px] animate-pulse motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}

export default function EventGrid({ events, renderedAt, freezeTime = false }: EventGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [currentTime, setCurrentTime] = useState(renderedAt);
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);
  const openedFromCardRef = useRef(false);
  const requestedSlug = searchParams.get("event");
  const [extraFortnights, setExtraFortnights] = useState(0);

  useEffect(() => {
    if (freezeTime) return;
    const refreshTime = () => setCurrentTime(new Date().toISOString());
    const initialRefresh = window.setTimeout(refreshTime, 0);
    const interval = window.setInterval(refreshTime, 60_000);

    return () => {
      window.clearTimeout(initialRefresh);
      window.clearInterval(interval);
    };
  }, [freezeTime]);

  const upcomingEvents = useMemo(
    () => listVisibleUpcomingEvents(events, new Date(currentTime), extraFortnights),
    [currentTime, events, extraFortnights],
  );

  const selectedEvent = requestedSlug
    ? events.find((event) => event.slug === requestedSlug) ?? null
    : null;

  function eventUrl(slug?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) params.set("event", slug);
    else params.delete("event");
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  function openEvent(event: CommunityEvent, trigger: HTMLButtonElement) {
    returnFocusRef.current = trigger;
    openedFromCardRef.current = true;
    router.push(eventUrl(event.slug), { scroll: false });
  }

  function closeEvent() {
    if (openedFromCardRef.current) {
      openedFromCardRef.current = false;
      router.back();
    } else {
      router.replace(eventUrl(), { scroll: false });
    }
  }

  return (
    <>
      {upcomingEvents.visible.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {upcomingEvents.visible.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              priority={index < 3}
              onSelect={openEvent}
            />
          ))}
        </div>
      ) : (
        <div className="board-state px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold">No upcoming events yet</h2>
          <p className="mt-2">
            Check back soon for the next community event.
          </p>
        </div>
      )}

      {upcomingEvents.hasMore ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            className="board-add min-h-11 rounded-sm px-5 text-[.9375rem] font-bold"
            onClick={() => setExtraFortnights((count) => count + 1)}
          >
            More events
          </button>
        </div>
      ) : null}

      <EventModal
        event={selectedEvent}
        requestedSlug={requestedSlug}
        returnFocusRef={returnFocusRef}
        onRequestClose={closeEvent}
        onRetry={() => router.refresh()}
      />
    </>
  );
}
