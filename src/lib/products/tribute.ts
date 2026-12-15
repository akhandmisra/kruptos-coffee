export type Tribute = {
  song: string;
  artist: string;
  year?: string;
};

/**
 * Parses a "Tribute:<Song> — <Artist> (<Year>)" Shopify tag value into its
 * parts — e.g. "Stairway to Heaven — Led Zeppelin (1971)" becomes
 * { song: "Stairway to Heaven", artist: "Led Zeppelin", year: "1971" }.
 * The year is optional and the dash can be a hyphen, en dash, or em dash
 * (easy to get wrong typing into Shopify admin). Returns undefined for
 * anything that doesn't parse, so a malformed tag just hides the tribute
 * card instead of showing garbled text.
 */
export function parseTribute(raw: string): Tribute | undefined {
  const match = raw.trim().match(/^(.+?)\s*[-–—]\s*(.+?)(?:\s*\((\d{4})\))?$/);
  if (!match) return undefined;
  const [, song, artist, year] = match;
  if (!song || !artist) return undefined;
  return { song: song.trim(), artist: artist.trim(), year };
}
