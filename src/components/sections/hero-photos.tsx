import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { Photo } from "@/components/photo";
import { photos } from "@/data/photos";

const SLIDES = [
  { photo: photos.sitePanorama, label: "Le site · Sidi Bibi, RN1" },
  { photo: photos.robot, label: "Unité de production" },
  { photo: photos.stockChariot, label: "Parc de stockage" },
] as const;

/** Slow crossfade of real site photos, framed behind the hero wall. */
export function HeroPhotos() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5500);
    return () => window.clearInterval(id);
  }, [reduce]);

  const slide = SLIDES[index]!;

  return (
    <div className="hero-photos" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.photo.src}
          className="hero-photos-slide"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <Photo photo={slide.photo} tint="duotone" priority={index === 0} kenburns alt="" />
        </motion.div>
      </AnimatePresence>
      <span className="hero-photos-label mono">
        <i />
        {slide.label}
      </span>
      <span className="hero-photos-dots">
        {SLIDES.map((s, i) => (
          <i key={s.label} className={i === index ? "is-active" : ""} />
        ))}
      </span>
    </div>
  );
}
