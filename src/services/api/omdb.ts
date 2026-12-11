// OMDb API client for IMDb, Rotten Tomatoes, Metacritic ratings and Awards
// Cached in memory + localStorage for 24h to save quota and ensure instant loads.

export interface OmdbRatings {
  imdbId: string;
  imdbRating?: string;
  imdbVotes?: string;
  rottenTomatoes?: string;
  metascore?: string;
  awards?: string;
}

interface OmdbRawResponse {
  Response: "True" | "False";
  imdbRating?: string;
  imdbVotes?: string;
  Metascore?: string;
  Awards?: string;
  Ratings?: { Source: string; Value: string }[];
}

const OMDB_KEY =
  (typeof process !== "undefined" && process.env?.OMDB_API_KEY) ||
  (import.meta.env.VITE_OMDB_API_KEY as string | undefined);

const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const STORAGE_PREFIX = "lumen_omdb_v1_";
const memoryCache = new Map<string, { data: OmdbRatings | null; expiresAt: number }>();

function getCached(imdbId: string): { hit: true; data: OmdbRatings | null } | { hit: false } {
  const now = Date.now();
  const mem = memoryCache.get(imdbId);
  if (mem && mem.expiresAt > now) {
    return { hit: true, data: mem.data };
  }

  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + imdbId);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.expiresAt > now) {
          memoryCache.set(imdbId, parsed);
          return { hit: true, data: parsed.data };
        }
        localStorage.removeItem(STORAGE_PREFIX + imdbId);
      }
    } catch {}
  }

  return { hit: false };
}

function setCached(imdbId: string, data: OmdbRatings | null) {
  const item = { data, expiresAt: Date.now() + CACHE_TTL_MS };
  memoryCache.set(imdbId, item);
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.setItem(STORAGE_PREFIX + imdbId, JSON.stringify(item));
    } catch {}
  }
}

const clean = (val?: string) => (val && val !== "N/A" ? val.trim() : undefined);

export async function getOmdbByImdbId(imdbId?: string | null): Promise<OmdbRatings | null> {
  if (!imdbId || !OMDB_KEY) return null;

  const cached = getCached(imdbId);
  if (cached.hit) return cached.data;

  try {
    const res = await fetch(
      `https://www.omdbapi.com/?i=${encodeURIComponent(imdbId)}&apikey=${encodeURIComponent(OMDB_KEY)}`,
    );
    if (!res.ok) return null;
    const raw = (await res.json()) as OmdbRawResponse;
    if (raw.Response !== "True") {
      setCached(imdbId, null);
      return null;
    }

    const rt = raw.Ratings?.find((r) => r.Source === "Rotten Tomatoes")?.Value;
    const parsed: OmdbRatings = {
      imdbId,
      imdbRating: clean(raw.imdbRating),
      imdbVotes: clean(raw.imdbVotes),
      rottenTomatoes: clean(rt),
      metascore: clean(raw.Metascore),
      awards: clean(raw.Awards),
    };

    const hasAnyData = Boolean(
      parsed.imdbRating || parsed.rottenTomatoes || parsed.metascore || parsed.awards,
    );
    const result = hasAnyData ? parsed : null;
    setCached(imdbId, result);
    return result;
  } catch {
    return null;
  }
}
