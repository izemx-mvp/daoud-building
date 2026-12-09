import { useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion, useScroll, useSpring } from "framer-motion";
import { BadgeCheck, Clock3, Ear, MapPin, Navigation, Ruler } from "lucide-react";

import { SwooshWord } from "@/components/brand/swoosh";
import {
  ClipReveal,
  DrawRule,
  EASE_OUT,
  Fig,
  MaskLines,
  ParallaxFrame,
  SectionCounter,
  WordReveal,
} from "@/components/fx";
import { CtaBand, MapEmbed, PageIntro } from "@/components/page-sections";
import { Photo } from "@/components/photo";
import { Reveal } from "@/components/reveal";
import { SITE_COORDINATES } from "@/components/sections/hero";
import { ValuesStack } from "@/components/sections/home";
import { mapLinkHref, site } from "@/config/site";
import { mission, objectives, timeline } from "@/data/company";
import { photos } from "@/data/photos";

export const Route = createFileRoute("/entreprise")({
  head: () => ({
    meta: [
      { title: "L’entreprise — Daoud Building à Sidi Bibi" },
      {
        name: "description",
        content:
          "Découvrez Daoud Building, distributeur de matériaux de construction depuis 2014 et acteur du préfabriqué béton dans le Souss.",
      },
      { property: "og:title", content: "L’entreprise — Daoud Building" },
      {
        property: "og:description",
        content: "Une entreprise ancrée dans le Souss, au service des chantiers depuis 2014.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CompanyPage,
});

const MISSION_ICONS = [BadgeCheck, Ear, Clock3, Ruler];
const SECTIONS = 6;

/** Horizontal timeline ruler: ticks, a progress line drawn by scroll, one node per period. */
function TimelineRuler() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return (
    <div ref={ref} className="truler">
      <div className="truler-track" aria-hidden="true">
        {Array.from({ length: 49 }, (_, i) => (
          <span key={i} className={`truler-tick${i % 6 === 0 ? " is-major" : ""}`} />
        ))}
        <motion.span className="truler-progress" style={{ scaleX: progress }} />
      </div>
      <ol className="truler-items">
        {timeline.map((step, i) => (
          <motion.li
            key={step.title}
            className="truler-item"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, delay: i * 0.12, ease: EASE_OUT }}
          >
            <span className="truler-node" aria-hidden="true" />
            <span className="truler-index mono">{String(i + 1).padStart(2, "0")}</span>
            <span className="truler-period">{step.period}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function CompanyPage() {
  return (
    <>
      <PageIntro
        eyebrow="L’entreprise"
        photo={photos.sitePanorama}
        index="01"
        crumbs={[{ label: "L’entreprise" }]}
        title={
          <>
            Une présence locale, une <SwooshWord>ambition</SwooshWord> industrielle.
          </>
        }
        description="Depuis 2014, Daoud Building distribue des matériaux de construction locaux et importés et développe une unité de nouvelle génération dédiée au préfabriqué béton."
      />

      {/* 01 — Parcours: horizontal timeline ruler */}
      <section className="ent-history section-space" aria-labelledby="history-title">
        <div className="container-wide">
          <div className="ent-history-head">
            <div>
              <SectionCounter index={1} total={SECTIONS} label="Notre parcours" />
              <h2 id="history-title" className="ent-display">
                <MaskLines>
                  <span>De la distribution</span>
                  <span className="text-outline">à la fabrication.</span>
                </MaskLines>
              </h2>
            </div>
            <p className="lead ent-history-lead">
              Une entreprise qui a grandi avec les chantiers de la région, et qui investit
              aujourd’hui dans l’industrie.
            </p>
          </div>
          <TimelineRuler />
          <div className="ent-history-photos">
            <ClipReveal from="left" className="ent-history-photo ent-history-photo-a">
              <ParallaxFrame amount={8}>
                <Photo photo={photos.entreeUsine} tint="grade" />
              </ParallaxFrame>
            </ClipReveal>
            <Fig n="02" className="ent-history-fig">
              {photos.entreeUsine.alt}
            </Fig>
            <ClipReveal from="right" delay={0.1} className="ent-history-photo ent-history-photo-b">
              <ParallaxFrame amount={12}>
                <Photo photo={photos.robot} tint="grade" />
              </ParallaxFrame>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* 02 — Vision: full-screen word reveal */}
      <section id="vision" className="ent-vision grain grain-dark" aria-labelledby="vision-title">
        <div className="container-wide ent-vision-inner">
          <SectionCounter index={2} total={SECTIONS} label="Notre vision" inverse />
          <h2 id="vision-title" className="sr-only">
            Notre vision
          </h2>
          <span className="ent-vision-mark" aria-hidden="true">
            «
          </span>
          <WordReveal
            as="blockquote"
            className="ent-vision-quote"
            pieces={[
              "Construire et former une équipe capable de transformer les besoins des clients en",
              { pill: <span className="ent-vision-key">solutions,</span>, label: "solutions," },
              "avec efficacité et expertise.",
            ]}
          />
          <p className="ent-vision-sign mono">Daoud Building · {site.tagline}</p>
        </div>
      </section>

      {/* 03 — Mission & objectives: asymmetric */}
      <section className="ent-mission section-space" aria-labelledby="mission-title">
        <div className="container-wide ent-mission-grid">
          <div className="ent-mission-aside">
            <SectionCounter index={3} total={SECTIONS} label="Notre mission" />
            <h2 id="mission-title" className="ent-display">
              <MaskLines>
                <span>Ce à quoi</span>
                <span>nous nous</span>
                <span className="text-outline">engageons.</span>
              </MaskLines>
            </h2>
          </div>
          <ol className="ent-mission-list">
            {mission.map((item, i) => {
              const Icon = MISSION_ICONS[i] ?? BadgeCheck;
              return (
                <Reveal key={item.title} delay={i * 0.05} className="ent-mission-row">
                  <span className="ent-mission-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="ent-mission-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>

        <div className="container-wide ent-objectives" aria-labelledby="objectives-title">
          <div className="ent-objectives-head">
            <SectionCounter index={4} total={SECTIONS} label="Nos objectifs" />
            <h2 id="objectives-title" className="ent-objectives-title">
              Progresser, <span className="text-outline">chaque année.</span>
            </h2>
          </div>
          <ol className="ent-objectives-list">
            {objectives.map((objective, i) => (
              <li key={objective} className="ent-objective">
                <span className="ent-objective-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <strong>{objective}</strong>
                <DrawRule delay={i * 0.12} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 05 — Values */}
      <section className="why2 section-space" aria-labelledby="values-title">
        <div className="container-wide">
          <div className="why2-head">
            <SectionCounter index={5} total={SECTIONS} label="Nos valeurs" />
            <h2 id="values-title" className="why2-title">
              <MaskLines>
                <span>Ce qui nous guide</span>
                <span className="text-outline">au quotidien.</span>
              </MaskLines>
            </h2>
            <p className="lead">{site.tagline}</p>
          </div>
          <ValuesStack />
        </div>
      </section>

      {/* 06 — Location: map + facade photo */}
      <section
        id="localisation"
        className="ent-location section-space"
        aria-labelledby="location-title"
      >
        <div className="container-wide">
          <div className="ent-location-head">
            <SectionCounter index={6} total={SECTIONS} label="Localisation" />
            <h2 id="location-title" className="ent-display">
              <MaskLines>
                <span>Sur la RN1,</span>
                <span className="text-outline">au cœur du Souss.</span>
              </MaskLines>
            </h2>
            <p className="lead">
              Notre site de Sidi Bibi, dans la province de Chtouka – Aït Baha, occupe une position
              stratégique sur la Route Nationale 1, à proximité d’Agadir.
            </p>
          </div>
          <div className="ent-location-grid">
            <MapEmbed className="ent-location-map" />
            <div className="ent-location-side">
              <ClipReveal from="up" className="ent-location-photo">
                <Photo photo={photos.facadeRoute} tint="grade" />
              </ClipReveal>
              <Fig n="03">{photos.facadeRoute.alt}</Fig>
              <div className="ent-address">
                <MapPin size={20} aria-hidden="true" className="ent-address-icon" />
                <span className="mono ent-address-coords">{SITE_COORDINATES}</span>
                <p className="ent-address-main">{site.address}</p>
                <p className="ent-address-region">{site.region}</p>
                <a href={mapLinkHref} target="_blank" rel="noreferrer" className="btn btn-sm">
                  <Navigation aria-hidden="true" /> Itinéraire
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
