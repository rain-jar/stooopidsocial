import { notFound } from "next/navigation";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import EventGrid from "@/components/events/EventGrid";
import { CALENDAR_PREVIEW_NOW, calendarPreviewEvents } from "@/lib/events/calendar-preview-fixtures";

export const dynamic = "force-dynamic";
export const robots = { index: false, follow: false };

export default function CalendarPreviewPage() {
  if (process.env.EVENT_CALENDAR_PREVIEW !== "true") notFound();

  return (
    <>
      <Header />
      <main className="calendar-board">
        <header className="board-heading">
          <h1 className="board-letters" aria-label="Stooopid">
            {Array.from("Stooopid", (letter, index) => (
              <span className="board-letter board-pinned" aria-hidden="true" key={index}>{letter}</span>
            ))}
          </h1>
          <p className="board-title">Community Calendar</p>
        </header>
        <section className="mx-auto mt-8 w-full max-w-[1140px]">
          <div className="mb-7">
            <h2 className="board-section-title">Upcoming stooopidities</h2>
            <p className="mt-2 text-sm text-[#493a30]/70">Preview with fixture data. Not the live calendar.</p>
          </div>
          <EventGrid events={calendarPreviewEvents} renderedAt={CALENDAR_PREVIEW_NOW} freezeTime />
        </section>
      </main>
      <Footer />
    </>
  );
}
