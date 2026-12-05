import Link from "next/link";
import { ANNOUNCEMENT_BAR_MESSAGE, ANNOUNCEMENT_BAR_HREF } from "@/lib/site";

// A continuously-scrolling bold ticker above the header, on every page —
// the same bright, running-banner pattern plenty of ecommerce sites use for
// a live promo. The message repeats several times per "lap" so there's no
// gap on very wide screens, and that whole lap is duplicated immediately
// after itself: animating the track by exactly -50% lines the second copy
// up with where the first one started, so the loop has no visible seam.
// Pure CSS (see .animate-marquee in globals.css) — no client JS needed.
const LAPS_PER_LOOP = 6;
const lap = Array.from({ length: LAPS_PER_LOOP }, () => ANNOUNCEMENT_BAR_MESSAGE).join("    ");

export function AnnouncementBar() {
  return (
    <div className="overflow-hidden bg-crema">
      <Link
        href={ANNOUNCEMENT_BAR_HREF}
        aria-label={`${ANNOUNCEMENT_BAR_MESSAGE} — view product`}
        className="group flex"
      >
        {/* Both copies are purely visual scrolling text — the aria-label on
            the Link above is the one thing a screen reader announces for
            this whole bar, so the repeated/duplicated text inside is hidden
            from assistive tech entirely rather than read out twice. */}
        <div
          aria-hidden="true"
          className="flex shrink-0 animate-marquee items-center py-2 group-hover:[animation-play-state:paused]"
        >
          <span className="shrink-0 whitespace-nowrap px-3 font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-ink sm:text-xs">
            {lap}
          </span>
          <span className="shrink-0 whitespace-nowrap px-3 font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-ink sm:text-xs">
            {lap}
          </span>
        </div>
      </Link>
    </div>
  );
}
