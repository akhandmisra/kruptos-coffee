"use client";

import { useState } from "react";
import { Tribute } from "@/lib/products/types";

/**
 * The product page's signature element: every Kruptos coffee is roasted as
 * a tribute to a song, and this is where that becomes something you can
 * actually press play on, not just a name. Opens on a styled "label" —
 * vinyl disc, tonearm, song/artist/year set like a 45's sleeve — and
 * pressing play drops the tonearm, spins the disc, and (when a Spotify
 * track was found server-side, see src/lib/spotify.ts) slides open a real
 * embedded player underneath. No track found still gets the full physical
 * moment, just with a "Find it on Spotify" link in place of the embed —
 * the card never looks broken for a coffee that hasn't been matched yet.
 */
export function TributePlayer({
  tribute,
  accent,
  trackId,
}: {
  tribute: Tribute;
  accent: string;
  trackId: string | null;
}) {
  const [playing, setPlaying] = useState(false);
  const searchUrl = `https://open.spotify.com/search/${encodeURIComponent(`${tribute.song} ${tribute.artist}`)}`;

  return (
    <div className="mt-6 overflow-hidden rounded-lg border border-bone/10 bg-ink-raised">
      <div className="p-5">
        <div className="flex items-center gap-4">
          {/* Tonearm + disc, built from two stacked absolutely-positioned
              pieces rather than an SVG so the colors stay in sync with the
              product's own accent token. */}
          <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
            <div
              className={`vinyl-groove absolute inset-0 rounded-full border-4 border-ink shadow-[0_2px_10px_rgba(0,0,0,0.4)] ${playing ? "vinyl-spin" : ""}`}
            >
              <div
                className="absolute inset-0 m-auto h-[30%] w-[30%] rounded-full border-2 border-ink"
                style={{ background: accent }}
              />
            </div>
            <div
              className="absolute -top-1 -right-1 h-9 w-9 origin-[85%_15%] transition-transform duration-500 ease-out sm:h-10 sm:w-10"
              style={{ transform: playing ? "rotate(28deg)" : "rotate(-18deg)" }}
              aria-hidden
            >
              <div className="absolute top-0 right-0 h-3 w-3 rounded-full border-2 border-bone-dim bg-ink-raised" />
              <div className="absolute top-2 right-2 h-[70%] w-0.5 origin-top rotate-45 bg-bone-dim" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-crema">
              The Tribute
            </p>
            <p className="mt-1 font-display text-xl leading-[1.05] text-bone sm:text-2xl">
              {tribute.song}
            </p>
            <p className="mt-1 font-mono text-xs text-bone-dim">
              {tribute.artist}
              {tribute.year ? ` · ${tribute.year}` : ""}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-end gap-[3px]" aria-hidden>
            {[0.6, 1, 0.75, 0.9].map((scale, i) => (
              <span
                key={i}
                className={`eq-bar w-[3px] rounded-full bg-crema ${playing ? "" : "opacity-30"}`}
                style={{
                  height: `${16 * scale}px`,
                  animationDelay: `${i * 0.12}s`,
                  animationPlayState: playing ? "running" : "paused",
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="shrink-0 rounded-full border border-crema/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-crema transition-colors hover:bg-crema hover:text-ink"
          >
            {playing ? "Stop" : "Play the tribute"}
          </button>
        </div>
      </div>

      {playing && (
        <div className="animate-in border-t border-bone/10 p-4">
          {trackId ? (
            <iframe
              title={`${tribute.song} — ${tribute.artist} on Spotify`}
              src={`https://open.spotify.com/embed/track/${trackId}?theme=0`}
              width="100%"
              height="152"
              style={{ borderRadius: 8, border: 0 }}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          ) : (
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-md border border-bone/10 px-4 py-3 font-sans text-sm text-bone-dim transition-colors hover:border-crema/40 hover:text-bone"
            >
              <span>
                Not matched to a Spotify track yet — search for it directly.
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-crema">
                Open Spotify →
              </span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
