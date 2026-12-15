"use client";

import { useEffect, useRef, useState } from "react";
import { Tribute } from "@/lib/products/types";

// Minimal hand-written types for Spotify's iFrame API — there's no package
// for this, see https://developer.spotify.com/documentation/embeds/references/iframe-api.
type SpotifyPlaybackUpdate = { data?: { isPaused?: boolean } };
type SpotifyEmbedController = {
  play: () => void;
  pause: () => void;
  destroy: () => void;
  addListener: (event: "playback_update", cb: (e: SpotifyPlaybackUpdate) => void) => void;
};
type SpotifyIFrameAPI = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIFrameAPI) => void;
  }
}

const SPOTIFY_IFRAME_API_SRC = "https://open.spotify.com/embed/iframe-api/v1";

// Spotify only calls window.onSpotifyIframeApiReady once, the first time
// its script finishes loading — cached here so a TributePlayer that mounts
// later (a client-side route change to another coffee's page) can reach an
// already-loaded API immediately instead of waiting on a callback that will
// never fire again.
let cachedIFrameAPI: SpotifyIFrameAPI | null = null;

/**
 * The product page's signature element: every Kruptos coffee is roasted as
 * a tribute to a song, and this is where that becomes something you can
 * actually press play on, not just a name. Opens on a styled "label" —
 * vinyl disc, tonearm, song/artist/year set like a 45's sleeve.
 *
 * The embed is wired up via Spotify's iFrame API as soon as a track is
 * matched (see src/lib/spotify.ts), rather than only when the panel opens —
 * so by the time someone actually presses play, the controller already
 * exists and play() is one direct call inside the click handler. Most
 * browsers, Safari included, only start audio from a call made directly
 * inside a user gesture; having the controller ready ahead of time is what
 * makes a single tap reliably work instead of the old two-tap flow (tap to
 * reveal the embed, then tap Spotify's own play button inside it).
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
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const pendingPlayRef = useRef(false);
  const searchUrl = `https://open.spotify.com/search/${encodeURIComponent(`${tribute.song} ${tribute.artist}`)}`;

  useEffect(() => {
    if (!trackId || !containerRef.current) return;
    let cancelled = false;

    const attach = (IFrameAPI: SpotifyIFrameAPI) => {
      if (cancelled || !containerRef.current) return;
      IFrameAPI.createController(
        containerRef.current,
        { uri: `spotify:track:${trackId}`, width: "100%", height: 152 },
        (controller) => {
          if (cancelled) return;
          controllerRef.current = controller;
          controller.addListener("playback_update", (e) => {
            if (e?.data?.isPaused !== undefined) setPlaying(!e.data.isPaused);
          });
          if (pendingPlayRef.current) {
            pendingPlayRef.current = false;
            controller.play();
          }
        }
      );
    };

    if (cachedIFrameAPI) {
      attach(cachedIFrameAPI);
    } else {
      const previousReady = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        cachedIFrameAPI = IFrameAPI;
        previousReady?.(IFrameAPI);
        attach(IFrameAPI);
      };
      if (!document.querySelector(`script[src="${SPOTIFY_IFRAME_API_SRC}"]`)) {
        const script = document.createElement("script");
        script.src = SPOTIFY_IFRAME_API_SRC;
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, [trackId]);

  const handlePressPlay = () => {
    if (!trackId) {
      // No track matched server-side — just reveal the "search on Spotify"
      // fallback link, there's nothing to actually play here.
      setPlaying((p) => !p);
      return;
    }
    if (playing) {
      controllerRef.current?.pause();
      setPlaying(false);
      return;
    }
    if (controllerRef.current) {
      controllerRef.current.play();
    } else {
      // The controller is still initializing (only possible in the first
      // moment after the page loads) — play as soon as it's ready.
      pendingPlayRef.current = true;
    }
    setPlaying(true);
  };

  return (
    <div className="mt-6 overflow-hidden rounded-lg border border-bone/10 bg-ink-raised">
      <div className="p-5">
        {/* Tonearm + disc, built from two stacked absolutely-positioned
            pieces rather than an SVG so the colors stay in sync with the
            product's own accent token. */}
        <div className="flex items-center gap-4">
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
            onClick={handlePressPlay}
            className="shrink-0 rounded-full border border-crema/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-crema transition-colors hover:bg-crema hover:text-ink"
          >
            {playing ? "Stop" : "Play the tribute"}
          </button>
        </div>
      </div>

      {trackId ? (
        // Kept mounted at all times (just collapsed) rather than only
        // rendered while playing — unmounting this div would destroy the
        // controller along with it, and then the next play tap would be
        // back to waiting on a fresh controller instead of one tap.
        <div
          className={`border-bone/10 transition-[max-height,opacity] duration-300 ease-out ${
            playing ? "max-h-[180px] border-t p-4 opacity-100" : "max-h-0 overflow-hidden p-0 opacity-0"
          }`}
        >
          <div ref={containerRef} />
        </div>
      ) : (
        playing && (
          <div className="animate-in border-t border-bone/10 p-4">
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
          </div>
        )
      )}
    </div>
  );
}
