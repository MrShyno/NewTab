export type SpotifyResource = {
  type: "track" | "album" | "playlist" | "artist" | "episode" | "show";
  id: string;
  url: string;
};

const SPOTIFY_TYPES = [
  "track",
  "album",
  "playlist",
  "artist",
  "episode",
  "show",
] as const;

export function parseSpotifyUrl(raw: string): SpotifyResource | null {
  const text = raw.trim();
  const uri = text.match(
    /^spotify:(track|album|playlist|artist|episode|show):([a-zA-Z0-9]+)/i,
  );
  if (uri) {
    const type = uri[1].toLowerCase() as SpotifyResource["type"];
    return {
      type,
      id: uri[2],
      url: `https://open.spotify.com/${type}/${uri[2]}`,
    };
  }

  const web = text.match(
    /open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|artist|episode|show)\/([a-zA-Z0-9]+)/i,
  );
  if (web) {
    const type = web[1].toLowerCase() as SpotifyResource["type"];
    if (!SPOTIFY_TYPES.includes(type)) return null;
    return {
      type,
      id: web[2],
      url: `https://open.spotify.com/${type}/${web[2]}`,
    };
  }
  return null;
}

export function spotifySearchUrl(query: string): string {
  return `https://open.spotify.com/search/${encodeURIComponent(query.trim())}`;
}
