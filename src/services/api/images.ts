import type { TmdbImage } from "./types";

const TMDB_IMG = "https://image.tmdb.org/t/p";

import fallbackPoster from "@/assets/poster-1.jpg";
import fallbackBackdrop from "@/assets/hero-1.jpg";

export const posterUrl = (path: string | null, size: "w300" | "w500" | "original" = "w500") =>
  path ? `${TMDB_IMG}/${size}${path}` : fallbackPoster;

export const backdropUrl = (
  path: string | null,
  size: "w780" | "w1280" | "original" = "original",
) => (path ? `${TMDB_IMG}/${size}${path}` : fallbackBackdrop);

export const profileUrl = (path: string | null, size: "w185" | "w300" = "w185") =>
  path ? `${TMDB_IMG}/${size}${path}` : "";

export function selectTopBackdrops(
  primaryPath: string | null,
  images?: TmdbImage[],
  limit = 3,
): string[] {
  const seen = new Set<string>();
  const paths: string[] = [];

  if (primaryPath) {
    seen.add(primaryPath);
    paths.push(primaryPath);
  }

  if (images && images.length > 0) {
    const sorted = [...images].sort((a, b) => {
      // Prefer clean backdrops without text overlays (iso_639_1 === null)
      const aNoLang = a.iso_639_1 === null ? 1 : 0;
      const bNoLang = b.iso_639_1 === null ? 1 : 0;
      if (aNoLang !== bNoLang) return bNoLang - aNoLang;
      // Then prefer higher vote average and resolution
      if (b.vote_average !== a.vote_average) return b.vote_average - a.vote_average;
      return b.width - a.width;
    });

    for (const img of sorted) {
      if (paths.length >= limit) break;
      if (img.file_path && !seen.has(img.file_path)) {
        seen.add(img.file_path);
        paths.push(img.file_path);
      }
    }
  }

  if (paths.length === 0) {
    return [fallbackBackdrop];
  }

  return paths.map((p) => backdropUrl(p, "original"));
}
