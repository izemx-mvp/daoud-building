import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Eyebrow } from "@/components/brand/block-stack";
import { SwooshWord } from "@/components/brand/swoosh";
import { site } from "@/config/site";
import {
  ClipReveal,
  EASE_OUT,
  Fig,
  Magnetic,
  MaskLines,
  ParallaxFrame,
  VelocityMarquee,
  VerticalLabel,
} from "@/components/fx";
import { Photo } from "@/components/photo";
import { HeroWall } from "@/components/sections/hero-wall";
import { HeroBlocks3D } from "@/components/three/lazy";
import { photos } from "@/data/photos";

/** Exact Daoud Building location (Google Maps place). */
export const SITE_COORDINATES = site.coordinatesLabel;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE_OUT },
});

export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  return (
    <>
      <section ref={ref} className="hero2 grain" aria-labelledby="hero-title">
        <div className="hero2-hairlines" aria-hidden="true" />
        <div className="hero2-grid container-wide">
          <div className="hero2-copy">
            <motion.div {...rise(0.05)}>
              <Eyebrow>Distribution · Préfabriqué béton</Eyebrow>
            </motion.div>
            <h1 id="hero-title" className="hero2-title">
              <MaskLines trigger="load" delay={0.12} stagger={0.11}>
                <span>Bâtir le</span>
                <span>
                  <SwooshWord delay={1.05}>Souss</SwooshWord>,
                </span>
                <span className="hero2-title-outline">depuis 2014.</span>
              </MaskLines>
            </h1>
            <motion.p className="lead hero2-lead" {...rise(0.55)}>
              Daoud Building distribue des matériaux de construction locaux et importés, et
              développe une unité de préfabriqué béton de nouvelle génération.
            </motion.p>
            <motion.div className="hero2-actions" {...rise(0.68)}>
              <Magnetic>
                <Link to="/activites" className="btn btn-lg">
                  Découvrir nos activités <ArrowRight className="arrow" aria-hidden="true" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/contact" className="btn btn-outline btn-lg">
                  Parlons de votre projet
                </Link>
              </Magnetic>
            </motion.div>
          </div>

          <div className="hero2-visual">
            <ClipReveal
              trigger="load"
              from="arch"
              delay={0.15}
              duration={1.6}
              className="hero2-arch"
            >
              <ParallaxFrame amount={7} className="hero2-arch-photo">
                <Photo photo={photos.sitePanorama} tint="grade" priority alt="" />
              </ParallaxFrame>
              <span className="hero2-arch-grid" aria-hidden="true" />
            </ClipReveal>
            <Fig n="01" className="hero2-fig">
              Le site de Sidi Bibi
            </Fig>
            <VerticalLabel className="hero2-vlabel">
              Agglo 20 × 20 × 50 cm — Préfabriqué béton
            </VerticalLabel>
            <HeroBlocks3D poster={<HeroWall />} scrollTarget={ref} className="hero2-scene" />
          </div>
        </div>

        <div className="hero2-strip container-wide mono">
          <span className="hero2-strip-live" aria-hidden="true">
            <i />
          </span>
          <span>{SITE_COORDINATES}</span>
          <span className="hero2-strip-sep" aria-hidden="true" />
          <span>Sidi Bibi</span>
          <span className="hero2-strip-sep" aria-hidden="true" />
          <span>RN1</span>
          <span className="hero2-strip-sep" aria-hidden="true" />
          <span>Depuis 2014</span>
          <a href="#qui-sommes-nous" className="hero2-scroll">
            Défiler <ArrowDown size={14} aria-hidden="true" />
            <span className="hero2-scroll-line" aria-hidden="true" />
          </a>
        </div>
      </section>
      <VelocityMarquee
        className="hero2-marquee"
        items={[
          "Distribution",
          "Préfabriqué béton",
          "Sur mesure",
          "Disponibilité",
          "Service",
          "Qualité",
        ]}
      />
    </>
  );
}
