// Server-side only — looks up the correct Spotify track for a coffee's
// tribute (song + artist, from the "Tribute:" Shopify tag, see
// src/lib/products/tribute.ts) so the product page can embed a real,
// playable Spotify widget instead of guessing a track ID by hand.
//
// Uses Spotify's standard Client Credentials flow: SPOTIFY_CLIENT_ID /
// SPOTIFY_CLIENT_SECRET (a free Spotify Developer app, no user login
// involved) exchange for an app-only access token, which is then used to
// search the catalog. Everything in here is designed to fail soft — a
// missing env var, a network hiccup, or zero search results all just
// return null, and the product page falls back to the tribute card's
// styled visual (no embed, no broken iframe) rather than ever erroring.
//
// The token is cached in module scope for the life of the server process —
// fine for a Next.js serverless function, which reuses a warm instance
// across requests until it's recycled, and worst case just re-fetches a
// token on a cold start.

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;

  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  try {
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      },
      body: "grant_type=client_credentials",
      // Token calls aren't per-request data — safe (and faster) to cache at
      // the fetch layer too, on top of the module-scope cache above.
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) return null;

    cachedToken = {
      value: data.access_token,
      // Refresh a minute early so a near-expiry token is never handed out.
      expiresAt: Date.now() + ((data.expires_in ?? 3600) - 60) * 1000,
    };
    return cachedToken.value;
  } catch {
    return null;
  }
}

export type SpotifyTrack = {
  id: string;
  name: string;
  artist: string;
  durationMs: number;
};

/**
 * Searches Spotify for the given song/artist pair and returns the best
 * match's track ID, or null if Spotify isn't configured, the request
 * fails, or nothing matches. Never throws.
 */
export async function findTributeTrack(song: string, artist: string): Promise<SpotifyTrack | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const query = `track:${song} artist:${artist}`;
    const res = await fetch(
      `https://api.spotify.com/v1/search?type=track&limit=1&q=${encodeURIComponent(query)}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const track = data?.tracks?.items?.[0];
    if (!track?.id) return null;

    return {
      id: track.id,
      name: track.name,
      artist: track.artists?.[0]?.name ?? artist,
      durationMs: track.duration_ms ?? 0,
    };
  } catch {
    return null;
  }
}
