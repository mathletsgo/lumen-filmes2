import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Star, Heart, Calendar } from "lucide-react";
import type { MediaItem } from "@/services/api/types";
import { useFavorites } from "@/lib/favorites";
import { useCertification } from "@/hooks/useCertification";
import { AgeBadge } from "./AgeBadge";
import { MoviePeekModal } from "./MoviePeekModal";

interface Props {
  movie: MediaItem;
  size?: "sm" | "md" | "lg" | "full";
  index?: number;
}

const LONG_PRESS_MS = 380;
const MOVE_CANCEL_PX = 10;

export function MovieCard({ movie, size = "md" }: Props) {
  const { has, toggle } = useFavorites();
  const isTV = movie.type === "tv";
  const { data: cert } = useCertification(movie.id, movie.type as "movie" | "tv");
  const isFav = has(movie.id, movie.type as "movie" | "tv");

  const [peekOpen, setPeekOpen] = useState(false);
  const [pressing, setPressing] = useState(false);

  const timerRef = useRef<number | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);

  const clearLongPress = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPressing(false);
    startPosRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    longPressTriggeredRef.current = false;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    setPressing(true);

    timerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setPressing(false);
      setPeekOpen(true);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(15);
        } catch {}
      }
    }, LONG_PRESS_MS);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!startPosRef.current) return;
    const dx = e.clientX - startPosRef.current.x;
    const dy = e.clientY - startPosRef.current.y;
    if (Math.hypot(dx, dy) > MOVE_CANCEL_PX) {
      clearLongPress();
    }
  };

  const handlePointerEnd = () => {
    clearLongPress();
  };

  const handleLinkClick = (e: React.MouseEvent) => {
    if (longPressTriggeredRef.current) {
      e.preventDefault();
      e.stopPropagation();
      longPressTriggeredRef.current = false;
    }
  };

  const widths = {
    sm: "w-40 sm:w-44",
    md: "w-52 sm:w-56",
    lg: "w-64 sm:w-72",
    full: "w-full",
  };

  return (
    <>
      <div
        className={`group relative shrink-0 ${widths[size]} gpu-accelerated select-none transition-transform duration-200 ${
          pressing ? "scale-[0.97]" : ""
        }`}
      >
        <Link
          to={isTV ? "/tv/$id" : "/movie/$id"}
          params={{ id: movie.id }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onClick={handleLinkClick}
          onContextMenu={(e) => {
            if (pressing || longPressTriggeredRef.current || peekOpen) {
              e.preventDefault();
            }
          }}
          draggable={false}
          className="block relative aspect-[2/3] overflow-hidden rounded-2xl shadow-card cinema-card card-sheen"
        >
          <img
            src={movie.poster}
            alt={movie.title}
            loading="lazy"
            decoding="async"
            draggable={false}
            width={512}
            height={768}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-95" />
          <div className="absolute top-3 left-3 z-10">
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-lg transition-transform duration-300 group-hover:scale-105">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              {movie.rating.toFixed(1)}
            </span>
          </div>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle(movie.id, movie.type as "movie" | "tv");
            }}
            className={`absolute top-3 right-3 z-10 w-8 h-8 grid place-items-center rounded-full glass-strong transition-all duration-300 hover:scale-110 cursor-pointer ${
              isFav
                ? "opacity-100 scale-100"
                : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100"
            }`}
            aria-label="Favoritar"
          >
            <Heart
              className={`w-4 h-4 transition-all duration-300 ${isFav ? "fill-red-500 text-red-500 scale-110" : "text-foreground"}`}
            />
          </button>
          <div className="absolute inset-x-0 bottom-0 z-10 p-4 transition-transform duration-300 group-hover:-translate-y-0.5">
            <h3 className="font-semibold text-sm leading-tight text-shadow-cinema line-clamp-2">
              {movie.title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
              {!isTV && movie.releaseDate && movie.year > new Date().getFullYear() ? (
                <span className="flex items-center gap-1 text-primary">
                  <Calendar className="w-3 h-3" />
                  {new Date(movie.releaseDate).toLocaleDateString("pt-BR")}
                </span>
              ) : (
                <span>{movie.year}</span>
              )}
              {cert && <AgeBadge code={cert} size="xs" />}
              {!isTV && (movie as any).duration && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/50 shrink-0" />
                  <span>{(movie as any).duration}</span>
                </>
              )}
            </div>
          </div>
        </Link>
      </div>

      <MoviePeekModal
        movie={movie}
        open={peekOpen}
        onClose={() => setPeekOpen(false)}
        certification={cert}
        isFav={isFav}
        onToggleFav={() => toggle(movie.id, movie.type as "movie" | "tv")}
      />
    </>
  );
}
