import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Play, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import type { MediaItem } from "@/services/api/types";
import { AgeBadge } from "@/components/AgeBadge";
import { useCertification } from "@/hooks/useCertification";
import { getAverageColor, updateThemeColor } from "@/lib/colorUtils";

interface Props {
  movies: MediaItem[];
  interval?: number;
}

const BLOCKED_GENRES = new Set(["news", "notícias", "talk", "reality", "soap", "novela"]);

export function HeroBanner({ movies, interval = 7000 }: Props) {
  const slides = movies
    .filter((m) => {
      const text = m.synopsis?.trim();
      if (!text || text === "Sinopse não disponível.") return false;
      if (m.genres?.some((g) => BLOCKED_GENRES.has(g.toLowerCase()))) return false;
      return true;
    })
    .slice(0, 8);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const t = setInterval(next, interval);
    return () => clearInterval(t);
  }, [paused, next, interval, slides.length]);

  // Dynamic theme color based on the current slide
  useEffect(() => {
    const backdrop = slides[index]?.backdrop;
    if (backdrop) {
      getAverageColor(backdrop).then((color) => {
        updateThemeColor(color);
      });
    }
    return () => {
      // Revert to black when navigating away from the banner
      updateThemeColor("#000000");
    };
  }, [slides, index]);

  if (slides.length === 0) return null;
  const current = slides[index];

  const handlePanEnd = (event: any, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x < -threshold) {
      next(); // Swiped left
    } else if (info.offset.x > threshold) {
      prev(); // Swiped right
    }
  };

  return (
    <motion.section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPanEnd={handlePanEnd}
      className="relative h-[75vh] min-h-[500px] sm:h-screen sm:min-h-[640px] w-full overflow-hidden touch-pan-y select-none"
    >
      {/* Backdrop crossfade */}
      <AnimatePresence mode="sync">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 0.8, ease: "easeOut" }, scale: { duration: 6, ease: "easeOut" } }}
          className="absolute inset-0 gpu-accelerated"
        >
          <img
            src={current.backdrop}
            alt={current.title}
            width={1920}
            height={1080}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-top animate-ken-burns"
          />
        </motion.div>
      </AnimatePresence>

      {/* Overlays */}
      <div className="absolute inset-0 cinema-vignette" />
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(to right, hsl(var(--background)) 20%, transparent 100%)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 h-full flex items-end pb-20 sm:pb-32 px-6 sm:px-20 lg:px-24 max-w-screen-2xl mx-auto">
        <AnimatePresence mode="wait">
          <SlideContent key={current.id} movie={current} />
        </AnimatePresence>
      </div>

      {/* Prev / Next buttons */}
      <button
        onClick={prev}
        aria-label="Anterior"
        className="hidden sm:grid absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 place-items-center rounded-full glass-strong hover:bg-primary/20 hover:scale-110 transition-all"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={next}
        aria-label="Próximo"
        className="hidden sm:grid absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 place-items-center rounded-full glass-strong hover:bg-primary/20 hover:scale-110 transition-all"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

    </motion.section>
  );
}

function SlideContent({ movie }: { movie: any }) {
  const { data: cert } = useCertification(movie.id, movie.type);
  const isTV = movie.type === "tv";
  const detailPath = isTV ? "/tv/$id" : "/movie/$id";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-2xl"
    >
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs font-medium tracking-widest uppercase mb-5">
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        Em destaque
      </div>

      <Link
        to={detailPath}
        params={{ id: String(movie.id) }}
        className="group block"
      >
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] sm:leading-[0.95] text-shadow-cinema group-hover:text-primary transition-colors">
          {movie.title}
        </h1>
      </Link>

      <div className="flex flex-wrap items-center gap-3 mt-6 text-sm">
        <span className="flex items-center gap-1 font-semibold">
          <Star className="w-4 h-4 fill-accent text-accent" />
          {typeof movie.rating === "number" ? movie.rating.toFixed(1) : "N/A"}
        </span>
        {movie.year && <span className="text-muted-foreground">{movie.year}</span>}
        {movie.duration && <span className="text-muted-foreground">{movie.duration}</span>}
        {cert && <AgeBadge code={cert} size="sm" />}
        <div className="flex flex-wrap gap-2">
          {movie.genres?.slice(0, 3).map((g: string) => (
            <span key={g} className="px-2.5 py-0.5 rounded-full glass text-xs">
              {g}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-4 sm:mt-6 text-sm sm:text-lg text-foreground/80 max-w-xl leading-relaxed line-clamp-3 pr-4 sm:pr-0">
        {movie.synopsis}
      </p>

      <div className="flex flex-row gap-2 sm:gap-3 mt-6 sm:mt-8 w-full sm:w-auto">
        <Link
          to={detailPath}
          params={{ id: String(movie.id) }}
          className="btn-shine flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2.5 sm:px-7 sm:py-3.5 rounded-full bg-primary/90 hover:bg-primary text-primary-foreground text-xs sm:text-base font-semibold shadow-lg hover:shadow-primary/30 hover:scale-[1.03] transition-all duration-300"
        >
          <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
          Assistir agora
        </Link>
      </div>
    </motion.div>
  );
}
