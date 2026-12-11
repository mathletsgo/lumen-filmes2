import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface BackdropSlideshowProps {
  images: string[];
  alt: string;
  intervalMs?: number;
  children?: ReactNode;
}

export function BackdropSlideshow({
  images,
  alt,
  intervalMs = 7000,
  children,
}: BackdropSlideshowProps) {
  const validImages = useMemo(
    () => Array.from(new Set(images.filter(Boolean))).slice(0, 3),
    [images],
  );

  const [index, setIndex] = useState(0);

  // Reset when navigating to another title
  const imagesKey = validImages.join("|");
  useEffect(() => {
    setIndex(0);
  }, [imagesKey]);

  // Preload all backdrops for instant, flash-free transitions
  useEffect(() => {
    if (typeof window === "undefined") return;
    validImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [imagesKey, validImages]);

  // Auto-rotate between available backdrops
  useEffect(() => {
    if (validImages.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % validImages.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [validImages.length, intervalMs, imagesKey]);

  const currentSrc = validImages[index] ?? validImages[0];

  return (
    <section className="relative h-screen min-h-[640px] w-full overflow-hidden bg-background">
      <AnimatePresence mode="sync" initial={false}>
        {currentSrc && (
          <motion.img
            key={currentSrc}
            src={currentSrc}
            alt={alt}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover object-top animate-ken-burns will-change-[opacity,transform]"
          />
        )}
      </AnimatePresence>

      {/* Preserved cinematic depth gradients + vignette */}
      <div className="absolute inset-0 cinema-vignette" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent pointer-events-none" />

      {children}

      {/* Subtle backdrop indicators when multiple images are available */}
      {validImages.length > 1 && (
        <div
          className="absolute top-24 right-6 sm:right-12 z-10 flex items-center gap-2 px-3 py-2 rounded-full glass"
          aria-label="Alternar imagem de fundo"
        >
          {validImages.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Imagem de fundo ${i + 1} de ${validImages.length}`}
              aria-pressed={i === index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index
                  ? "w-6 bg-foreground"
                  : "w-1.5 bg-foreground/40 hover:bg-foreground/70"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
