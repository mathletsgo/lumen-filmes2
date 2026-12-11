import { Trophy } from "lucide-react";
import type { OmdbRatings } from "@/services/api/omdb";

interface ExternalRatingsBarProps {
  omdb?: OmdbRatings | null;
}

export function ExternalRatingsBar({ omdb }: ExternalRatingsBarProps) {
  const hasRatings = Boolean(omdb?.imdbRating || omdb?.rottenTomatoes || omdb?.metascore);

  if (!hasRatings && !omdb?.awards) return null;

  const metascoreNum = omdb?.metascore ? Number(omdb.metascore) : NaN;
  const metascoreColor =
    !Number.isNaN(metascoreNum) && metascoreNum >= 61
      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/35"
      : !Number.isNaN(metascoreNum) && metascoreNum >= 40
        ? "bg-amber-500/20 text-amber-400 border-amber-500/35"
        : "bg-red-500/20 text-red-400 border-red-500/35";

  return (
    <div className="mt-4 space-y-2.5">
      {hasRatings && (
        <div className="flex flex-wrap items-center gap-2.5">
          {omdb?.imdbRating && (
            <span
              title={omdb.imdbVotes ? `IMDb (${omdb.imdbVotes} votos)` : "Nota IMDb"}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-strong border border-[#F5C518]/30 text-xs sm:text-sm font-semibold"
            >
              <span className="px-1.5 py-0.5 rounded bg-[#F5C518] text-black font-black text-[10px] leading-none tracking-tight">
                IMDb
              </span>
              <span className="text-foreground font-bold">{omdb.imdbRating}</span>
              <span className="text-muted-foreground text-xs">/10</span>
              {omdb.imdbVotes && (
                <span className="hidden sm:inline text-[11px] text-muted-foreground font-normal">
                  ({omdb.imdbVotes})
                </span>
              )}
            </span>
          )}

          {omdb?.rottenTomatoes && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-strong border border-red-500/25 text-xs sm:text-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
              <span className="text-foreground font-bold">{omdb.rottenTomatoes}</span>
              <span className="text-muted-foreground text-xs font-normal">Rotten Tomatoes</span>
            </span>
          )}

          {omdb?.metascore && (
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-strong border border-white/10 text-xs sm:text-sm font-semibold">
              <span className={`px-1.5 py-0.5 rounded border font-black text-[11px] leading-none ${metascoreColor}`}>
                {omdb.metascore}
              </span>
              <span className="text-muted-foreground text-xs font-normal">Metacritic</span>
            </span>
          )}
        </div>
      )}

      {omdb?.awards && (
        <p className="inline-flex items-center gap-2 text-xs sm:text-sm text-amber-300/90">
          <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{omdb.awards}</span>
        </p>
      )}
    </div>
  );
}
