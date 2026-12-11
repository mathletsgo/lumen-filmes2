import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Star, Calendar, Heart, X, ExternalLink, Film, Tv } from "lucide-react";
import type { MediaItem } from "@/services/api/types";
import { getMediaOmdbRatings } from "@/services/api/tmdb";
import { AgeBadge } from "./AgeBadge";

interface MoviePeekModalProps {
  movie: MediaItem;
  open: boolean;
  onClose: () => void;
  certification?: string | null;
  isFav: boolean;
  onToggleFav: () => void;
}

export function MoviePeekModal({
  movie,
  open,
  onClose,
  certification,
  isFav,
  onToggleFav,
}: MoviePeekModalProps) {
  const isTV = movie.type === "tv";
  const detailPath = isTV ? "/tv/$id" : "/movie/$id";

  const { data: omdb } = useQuery({
    queryKey: ["omdb", movie.type, movie.id],
    queryFn: () => getMediaOmdbRatings(movie.id, movie.type as "movie" | "tv"),
    enabled: open,
    staleTime: 1000 * 60 * 60 * 24,
  });

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] grid place-items-center p-4 bg-black/55 backdrop-blur-md select-none"
          role="dialog"
          aria-modal="true"
          aria-label={`Prévia de ${movie.title}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl overflow-hidden bg-zinc-950/80 backdrop-blur-2xl border border-white/15 shadow-elevated text-foreground"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar prévia"
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/15 grid place-items-center text-white/80 hover:text-white hover:bg-black/75 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Backdrop header */}
            <div className="relative h-48 sm:h-56 w-full overflow-hidden">
              <img
                src={movie.backdrop || movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/45 to-transparent" />
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white">
                  {isTV ? <Tv className="w-3 h-3" /> : <Film className="w-3 h-3" />}
                  {isTV ? "Série" : "Filme"}
                </span>
              </div>
            </div>

            {/* Info body */}
            <div className="relative -mt-14 px-5 pb-5 sm:px-6 sm:pb-6">
              <div className="flex items-end gap-4">
                <div className="w-20 sm:w-24 aspect-[2/3] rounded-xl overflow-hidden border border-white/15 shadow-card shrink-0 bg-zinc-900">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 pb-1">
                  <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-shadow-cinema line-clamp-2">
                    {movie.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-white font-bold">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      {movie.rating.toFixed(1)}
                    </span>
                    {omdb?.imdbRating && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5C518]/15 border border-[#F5C518]/35 text-white font-bold">
                        <span className="text-[#F5C518] font-black text-[10px]">IMDb</span>
                        {omdb.imdbRating}
                      </span>
                    )}
                    {omdb?.rottenTomatoes && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-white font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        {omdb.rottenTomatoes}
                      </span>
                    )}
                    {movie.year > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {movie.year}
                      </span>
                    )}
                    {!isTV && movie.duration && <span>• {movie.duration}</span>}
                    {certification && <AgeBadge code={certification} size="xs" />}
                  </div>
                </div>
              </div>

              {/* Genres */}
              {movie.genres && movie.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {movie.genres.slice(0, 4).map((g) => (
                    <span
                      key={g}
                      className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-foreground/85"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Synopsis */}
              <p className="mt-3.5 text-xs sm:text-sm text-foreground/80 leading-relaxed line-clamp-4">
                {movie.synopsis || "Sinopse não disponível."}
              </p>

              {/* Quick actions */}
              <div className="flex items-center gap-2.5 mt-5">
                <button
                  type="button"
                  onClick={onToggleFav}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isFav
                      ? "bg-red-500/20 text-red-400 border border-red-500/35 hover:bg-red-500/30"
                      : "bg-white/10 hover:bg-white/15 border border-white/15 text-white"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? "fill-red-500 text-red-500" : ""}`} />
                  {isFav ? "Favoritado" : "Favoritar"}
                </button>

                <Link
                  to={detailPath}
                  params={{ id: String(movie.id) }}
                  onClick={onClose}
                  className="btn-shine ml-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Ver página
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
