import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import { usePopular, usePopularTV, useTVAnime } from "@/hooks/useTmdb";
import { Play, Star } from "lucide-react";

function getHighResPoster(poster?: string): string {
  if (!poster) return "";
  return poster.replace("/w500/", "/original/").replace("/w300/", "/original/");
}

export const Route = createFileRoute("/wallpaper")({
  component: WallpaperPage,
});

function WallpaperPage() {
  const moviesQuery = usePopular();
  const seriesQuery = usePopularTV();
  const animeQuery = useTVAnime();

  const [shuffledMovies, setShuffledMovies] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const isLoading = moviesQuery.isLoading || seriesQuery.isLoading || animeQuery.isLoading;
  const interval = 10000; // 10 seconds

  // Combine and shuffle items once they are loaded
  useEffect(() => {
    const movies = moviesQuery.data ?? [];
    const series = seriesQuery.data ?? [];
    const anime = animeQuery.data ?? [];

    if (movies.length > 0 || series.length > 0 || anime.length > 0) {
      const blockedGenres = new Set(["news", "notícias", "talk", "reality", "soap", "novela"]);
      const combined = [...movies, ...series, ...anime].filter((item) => {
        const text = item.synopsis?.trim();
        if (!item.backdrop || !text || text === "Sinopse não disponível.") return false;
        if (item.genres?.some((g: string) => blockedGenres.has(g.toLowerCase()))) return false;
        return true;
      });
      // Shuffle combined list
      const shuffled = combined.sort(() => Math.random() - 0.5);
      setShuffledMovies(shuffled);
    }
  }, [moviesQuery.data, seriesQuery.data, animeQuery.data]);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % shuffledMovies.length);
    setProgress(0);
  }, [shuffledMovies.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + shuffledMovies.length) % shuffledMovies.length);
    setProgress(0);
  }, [shuffledMovies.length]);

  const handlePanEnd = (event: any, info: PanInfo) => {
    const threshold = 50;
    // Changed to vertical swipe (TikTok style)
    if (info.offset.y < -threshold) {
      nextSlide(); // Swipe Up
    } else if (info.offset.y > threshold) {
      prevSlide(); // Swipe Down
    }
  };

  // Progress and auto-rotation logic
  useEffect(() => {
    if (!isPlaying || shuffledMovies.length === 0) return;

    const tick = 100; // Update progress every 100ms
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextSlide();
          return 0;
        }
        return prev + (tick / interval) * 100;
      });
    }, tick);

    return () => clearInterval(timer);
  }, [isPlaying, shuffledMovies.length, nextSlide]);

  // Keyboard navigation (arrows + space to pause/resume)
  useEffect(() => {
    if (shuffledMovies.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        nextSlide();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        prevSlide();
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shuffledMovies.length, nextSlide, prevSlide]);

  const currentMovie = shuffledMovies[currentIndex];
  const nextMovie = shuffledMovies[(currentIndex + 1) % shuffledMovies.length];

  // Preload next slide image matching current device orientation
  useEffect(() => {
    if (typeof window === "undefined" || !nextMovie) return;
    const isPortraitMobile = window.matchMedia("(max-width: 767px) and (orientation: portrait), (max-width: 639px)").matches;
    const nextSrc = isPortraitMobile
      ? getHighResPoster(nextMovie.poster) || nextMovie.backdrop
      : nextMovie.backdrop;
    if (nextSrc) {
      const img = new Image();
      img.src = nextSrc;
    }
  }, [nextMovie]);

  if (isLoading || shuffledMovies.length === 0) {
    return (
      <div className="fixed inset-0 h-[100dvh] z-10 grid place-items-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground animate-pulse">Preparando vitrine...</p>
        </div>
      </div>
    );
  }

  const detailPath = currentMovie.type === "tv" ? "/tv/$id" : "/movie/$id";
  const indicatorCount = Math.min(shuffledMovies.length, 10);
  const mobilePoster = getHighResPoster(currentMovie.poster) || currentMovie.backdrop;

  return (
    <motion.div
      onPanEnd={handlePanEnd}
      className="fixed inset-0 h-[100dvh] z-10 bg-black overflow-hidden select-none touch-none"
    >
      {/* Background Slides — vertical HD poster on mobile portrait, 16:9 backdrop on desktop */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={`${currentMovie.type}-${currentMovie.id}`}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 will-change-[opacity,transform]"
        >
          <picture className="block w-full h-full">
            <source media="(max-width: 767px) and (orientation: portrait)" srcSet={mobilePoster} />
            <source media="(max-width: 639px)" srcSet={mobilePoster} />
            <img
              src={currentMovie.backdrop}
              alt={currentMovie.title}
              className="w-full h-full object-cover object-center md:object-top animate-ken-burns"
            />
          </picture>
          <div className="absolute inset-0 cinema-vignette" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/20 sm:from-black/85 sm:via-black/15 sm:to-transparent pointer-events-none" />
        </motion.div>
      </AnimatePresence>

      {/* Minimalist bottom-left info */}
      <div className="relative z-10 h-full flex flex-col justify-end pb-10 sm:pb-12 pl-5 pr-16 sm:px-12 max-w-screen-2xl mx-auto pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentMovie.type}-${currentMovie.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg pointer-events-auto"
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-white/75 mb-2">
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                {currentMovie.rating.toFixed(1)}
              </span>
              {currentMovie.year > 0 && (
                <>
                  <span className="text-white/40">•</span>
                  <span>{currentMovie.year}</span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-shadow-cinema mb-4">
              {currentMovie.title}
            </h1>

            <Link
              to={detailPath}
              params={{ id: String(currentMovie.id) }}
              className="btn-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 hover:scale-105 transition-all text-white text-xs sm:text-sm font-semibold"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Assistir agora
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle slide indicators */}
      <div className="absolute top-1/2 right-4 sm:right-6 -translate-y-1/2 z-20 flex flex-col gap-2 opacity-60 hover:opacity-100 transition-opacity">
        {Array.from({ length: indicatorCount }).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => {
              setCurrentIndex(i);
              setProgress(0);
            }}
            className={`w-1 rounded-full transition-all duration-500 ${
              i === currentIndex % indicatorCount
                ? "h-6 bg-white"
                : "h-1.5 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>

      {/* Subtle bottom progress bar */}
      <div className="absolute inset-x-0 bottom-0 z-20 h-0.5 bg-white/10">
        <div
          className="h-full bg-primary transition-[width] duration-100 ease-linear"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </motion.div>
  );
}
