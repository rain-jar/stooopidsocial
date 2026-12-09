import LinkIcon from "@/components/links/LinkIcon";
import { runContent } from "@/data/run";

export default function RunFooter() {
  return (
    <footer className="run-footer run-tone-dark border-t-[3px] px-5 py-8">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-3 text-sm">
        <p className="text-base font-bold">{runContent.footer.motto}</p>
        <p>© {new Date().getFullYear()} {runContent.footer.copyrightName}</p>
        <a
          href={runContent.photos.follow.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Stooopid Run Crew on Instagram"
          className="grid size-11 place-items-center rounded-full outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#EF9F27]"
        >
          <LinkIcon name="instagram" className="h-7 w-7" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </footer>
  );
}
