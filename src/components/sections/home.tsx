import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Factory,
  FileDown,
  Handshake,
  HardHat,
  Headset,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { WhatsAppIcon } from "@/components/brand/icons";
import {
  Depth,
  DrawRule,
  Fig,
  Magnetic,
  MaskLines,
  ParallaxFrame,
  SectionCounter,
  WordReveal,
} from "@/components/fx";
import { Photo } from "@/components/photo";
import { ProductArtwork } from "@/components/product-artwork";
import { RangeObject3D } from "@/components/three/lazy";
import { site, telHref, whatsappHref } from "@/config/site";
import { activities, values } from "@/data/company";
import { galleryItems } from "@/data/gallery";
import { activityPhotos, photoByPath, photos, rangePhotos, type SitePhoto } from "@/data/photos";
import { getProductsInCategory, productCategories } from "@/data/products";

export const HOME_SECTIONS = 10;

const pad = (n: number) => String(n).padStart(2, "0");

/* -------------------------------------------------------------------------- */
/* Count-up                                                                    */
/* -------------------------------------------------------------------------- */

export function CountUp({ value, from = 0 }: { value: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  useEffect(() => {
    if (!inView || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    const controls = animate(from, value, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = pad(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, value, from]);
  return (
    <span ref={ref} className="tabular-nums">
      {pad(value)}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 — Manifesto + facts ruler                                                */
/* -------------------------------------------------------------------------- */

const FACTS = [
  { value: <CountUp value={2014} from={1990} />, label: "Début de la distribution" },
  { value: <CountUp value={2} />, label: "Métiers · distribution & fabrication" },
  { value: <CountUp value={4} />, label: "Gammes de préfabriqué béton" },
  { value: "RN1", label: "Sidi Bibi · Chtouka – Aït Baha" },
];

export function FactsRuler({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className={`ruler ${inverse ? "is-inverse" : ""}`}>
      <motion.div
        className="ruler-scale"
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />
      <ol className="ruler-facts">
        {FACTS.map((fact, i) => (
          <motion.li
            key={fact.label}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.3 + i * 0.12 }}
          >
            <span className="ruler-tick" aria-hidden="true" />
            <strong className="ruler-value">{fact.value}</strong>
            <span className="ruler-label">{fact.label}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

export function AboutManifesto() {
  return (
    <section
      id="qui-sommes-nous"
      className="manifesto section-space"
      aria-labelledby="manifesto-title"
    >
      <div className="container-wide">
        <SectionCounter index={2} total={HOME_SECTIONS} label="Qui sommes-nous" />
        <h2 id="manifesto-title" className="sr-only">
          Qui sommes-nous
        </h2>
        <WordReveal
          className="manifesto-text"
          pieces={[
            "Depuis 2014, Daoud Building distribue des matériaux de construction locaux et importés depuis Sidi Bibi",
            { pill: <Photo photo={photos.facadeRoute} alt="" />, label: "Le site Daoud Building" },
            "sur la RN1, à proximité d’Agadir. Portée par une ambition industrielle, l’entreprise développe une unité de nouvelle génération",
            { pill: <Photo photo={photos.robot} alt="" />, label: "Robot de palettisation" },
            "dédiée au préfabriqué béton, avec une équipe formée et qualifiée.",
          ]}
        />
        <div className="manifesto-foot">
          <FactsRuler />
          <Link to="/entreprise" className="text-link manifesto-link">
            Découvrir l’entreprise <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 03 — Activities: interactive rows, cursor-follow photo                      */
/* -------------------------------------------------------------------------- */

export function ActivityRows() {
  const [active, setActive] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 220, damping: 26, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 220, damping: 26, mass: 0.6 });

  const onMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse" || !list.current) return;
    const r = list.current.getBoundingClientRect();
    px.set(e.clientX - r.left);
    py.set(e.clientY - r.top);
  };

  return (
    <section className="arows section-space" aria-labelledby="arows-title">
      <div className="container-wide">
        <div className="arows-head">
          <SectionCounter index={3} total={HOME_SECTIONS} label="Nos activités" />
          <h2 id="arows-title" className="arows-title">
            <MaskLines>
              <span>Trois savoir-faire,</span>
              <span className="text-outline">un seul interlocuteur.</span>
            </MaskLines>
          </h2>
        </div>
        <ol
          ref={list}
          className="arows-list"
          onPointerMove={onMove}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        >
          {activities.map((activity, i) => {
            const open = active === i;
            return (
              <li
                key={activity.id}
                className={`arow ${open ? "is-open" : ""}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              >
                <DrawRule delay={i * 0.12} />
                <h3 className="arow-heading">
                  <button
                    type="button"
                    className="arow-trigger"
                    aria-expanded={open}
                    aria-controls={`arow-panel-${activity.id}`}
                    id={`arow-${activity.id}`}
                    onClick={() => setActive(open ? null : i)}
                  >
                    <span className="arow-num mono">{activity.index}</span>
                    <span className="arow-title">{activity.short}</span>
                    <span className="arow-icon" aria-hidden="true">
                      <Plus />
                    </span>
                  </button>
                </h3>
                <div
                  id={`arow-panel-${activity.id}`}
                  role="region"
                  aria-labelledby={`arow-${activity.id}`}
                  className="arow-panel"
                  inert={!open}
                >
                  <div className="arow-panel-inner">
                    <span className="arow-photo">
                      <Photo photo={activityPhotos[activity.id]} ratio="16 / 10" tint="grade" />
                    </span>
                    <p>{activity.summary}</p>
                    <Link to="/activites" hash={activity.id} className="text-link">
                      En savoir plus <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
          <li aria-hidden="true" className="arow-last">
            <DrawRule delay={0.36} />
          </li>
        </ol>
        <motion.div className="arows-cursor" style={{ x: sx, y: sy }} aria-hidden="true">
          {activities.map((activity, i) => (
            <motion.div
              key={activity.id}
              className="arows-cursor-photo"
              initial={false}
              animate={{
                opacity: active === i ? 1 : 0,
                scale: active === i ? 1 : 0.85,
                rotate: active === i ? -3 : 2,
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <Photo photo={activityPhotos[activity.id]} alt="" />
            </motion.div>
          ))}
        </motion.div>
        <Link to="/activites" className="text-link arows-all">
          Toutes nos activités <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 — The unit on the ground: full-bleed collage with depth                  */
/* -------------------------------------------------------------------------- */

export function PlantCollage() {
  return (
    <section className="plant2" aria-labelledby="plant2-title">
      <div className="plant2-hero">
        <ParallaxFrame amount={9} className="plant2-main">
          <Photo photo={photos.centrale} tint="grade" alt={photos.centrale.alt} />
        </ParallaxFrame>
        <div className="plant2-hero-copy container-wide">
          <SectionCounter index={5} total={HOME_SECTIONS} label="Sur le terrain" inverse />
          <h2 id="plant2-title" className="plant2-title">
            <MaskLines>
              <span>Notre unité,</span>
              <span className="text-outline-inverse">sur le terrain.</span>
            </MaskLines>
          </h2>
        </div>
        <Fig n="06" className="plant2-hero-fig">
          Centrale à béton et silos — Sidi Bibi
        </Fig>
      </div>
      <div className="plant2-collage container-wide">
        <p className="plant2-text">
          Une centrale à béton, une ligne de production équipée d’un robot de palettisation et un
          parc de stockage, réunis sur notre site de Sidi Bibi.
        </p>
        <Depth speed={60} className="plant2-frame plant2-a">
          <figure>
            <Photo photo={photos.robot} ratio="4 / 3" tint="duotone" />
            <figcaption>
              <Fig n="07">Robot de palettisation</Fig>
            </figcaption>
          </figure>
        </Depth>
        <Depth speed={130} className="plant2-frame plant2-b">
          <figure>
            <Photo photo={photos.stockChariot} ratio="4 / 5" />
            <figcaption>
              <Fig n="08">Parc de stockage</Fig>
            </figcaption>
          </figure>
        </Depth>
        <Depth speed={30} className="plant2-frame plant2-c">
          <figure>
            <Photo photo={photos.entreeUsine} ratio="1 / 1" tint="duotone" />
            <figcaption>
              <Fig n="09">Entrée du site</Fig>
            </figcaption>
          </figure>
        </Depth>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 06 — Ranges: sticky 3D showcase                                             */
/* -------------------------------------------------------------------------- */

export function RangesShowcase() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = items.current.indexOf(entry.target as HTMLLIElement);
            if (index >= 0) setActive(index);
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);
  const category = productCategories[active]!;

  return (
    <section className="showcase section-space" aria-labelledby="showcase-title">
      <div className="container-wide">
        <div className="showcase-head">
          <SectionCounter index={6} total={HOME_SECTIONS} label="Ce que nous fabriquons" />
          <h2 id="showcase-title" className="showcase-title">
            <MaskLines>
              <span>Quatre gammes de</span>
              <span className="text-outline">préfabriqué béton.</span>
            </MaskLines>
          </h2>
        </div>
        <div className="showcase-grid">
          <div className="showcase-stage" aria-hidden="true">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={category.id}
                className="showcase-giant"
                style={{ ["--len" as string]: category.label.length }}
                initial={{ y: "40%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-40%", opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                {category.label}
              </motion.span>
            </AnimatePresence>
            <RangeObject3D
              category={category.id}
              className="showcase-object"
              poster={<ProductArtwork category={category.id} variant="full" annotate={false} />}
            />
            <span className="showcase-counter mono">
              {category.index} / {pad(productCategories.length)}
            </span>
            <span className="showcase-crop crop-marks" />
          </div>
          <ol className="showcase-list">
            {productCategories.map((c, i) => (
              <li
                key={c.id}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className={`showcase-item ${i === active ? "is-active" : ""}`}
              >
                <span className="showcase-item-media">
                  <Photo
                    photo={rangePhotos[c.id].main}
                    ratio="16 / 10"
                    contain={Boolean(rangePhotos[c.id].contain)}
                  />
                </span>
                <p className="showcase-item-index mono">Gamme {c.index}</p>
                <h3>{c.title}</h3>
                <p className="showcase-item-text">{c.description}</p>
                <p className="showcase-item-uses mono">{c.uses.join(" · ")}</p>
                <ul className="tech-chips" aria-label={`Formats ${c.label.toLowerCase()}`}>
                  {getProductsInCategory(c.id).map((p) => (
                    <li key={p.slug} className="tech-chip mono">
                      {p.name}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/production/$categorie"
                  params={{ categorie: c.id }}
                  className="btn btn-outline"
                  onFocus={() => setActive(i)}
                >
                  Voir la fiche technique <ArrowRight className="arrow" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 07 — Values: stacking cards                                                 */
/* -------------------------------------------------------------------------- */

const VALUE_VISUALS: { icon: LucideIcon; photo: SitePhoto; tone: string }[] = [
  { icon: Factory, photo: photos.robot, tone: "navy" },
  { icon: Handshake, photo: photos.entreeUsine, tone: "blue" },
  { icon: BadgeCheck, photo: photos.agglosPalette, tone: "concrete" },
  { icon: Headset, photo: photos.stockChariot, tone: "deep" },
  { icon: HardHat, photo: photos.presentoirAgglosHourdis, tone: "blue" },
];

function ValueCard({
  index,
  total,
  progress,
  title,
  text,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  title: string;
  text: string;
}) {
  const visual = VALUE_VISUALS[index % VALUE_VISUALS.length]!;
  const Icon = visual.icon;
  const target = 1 - (total - 1 - index) * 0.04;
  const scale = useTransform(progress, [index / total, 1], [1, target]);
  const dim = useTransform(
    progress,
    [index / total, Math.min(1, (index + 1.2) / total)],
    [0, index === total - 1 ? 0 : 0.28],
  );
  return (
    <div className="vcard-wrap" style={{ ["--i" as string]: index }}>
      <motion.article className={`vcard vcard-${visual.tone}`} style={{ scale }}>
        <motion.span className="vcard-dim" style={{ opacity: dim }} aria-hidden="true" />
        <div className="vcard-copy">
          <span className="vcard-num" aria-hidden="true">
            {pad(index + 1)}
          </span>
          <Icon className="vcard-icon" strokeWidth={1} aria-hidden="true" />
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        <div className="vcard-photo">
          <Photo photo={visual.photo} tint="grade" alt="" />
          <span className="vcard-fig mono">
            {pad(index + 1)} / {pad(total)}
          </span>
        </div>
      </motion.article>
    </div>
  );
}

export function ValuesStack() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className="vstack">
      {values.map((value, i) => (
        <ValueCard
          key={value.title}
          index={i}
          total={values.length}
          progress={scrollYProgress}
          title={value.title}
          text={value.text}
        />
      ))}
    </div>
  );
}

export function WhySection() {
  return (
    <section className="why2 section-space" aria-labelledby="why2-title">
      <div className="container-wide">
        <div className="why2-head">
          <SectionCounter index={7} total={HOME_SECTIONS} label="Pourquoi Daoud Building" />
          <h2 id="why2-title" className="why2-title">
            <MaskLines>
              <span>Ce qui fait</span>
              <span className="text-outline">notre différence.</span>
            </MaskLines>
          </h2>
          <p className="lead">
            {site.tagline}
            {" "}: cinq engagements portés par une équipe formée et qualifiée.
          </p>
        </div>
        <ValuesStack />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 08 — Gallery film strip: drag with momentum, "Glisser" cursor               */
/* -------------------------------------------------------------------------- */

const STRIP = [
  "site-panorama",
  "presentoir-agglos",
  "robot-palettisation",
  "pave-holanda",
  "parc-stockage-chariot",
  "hourdis-palette",
  "presentoir-paves",
  "bordure",
  "centrale-silos",
  "pave-behaton-pose",
]
  .map((id) => galleryItems.find((item) => item.id === id))
  .filter((item): item is (typeof galleryItems)[number] => Boolean(item));

export function GalleryStrip() {
  const scroller = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const drag = useRef({ active: false, startX: 0, start: 0, lastX: 0, lastT: 0, v: 0, moved: 0 });
  const raf = useRef(0);
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const scx = useSpring(cx, { stiffness: 300, damping: 30 });
  const scy = useSpring(cy, { stiffness: 300, damping: 30 });
  const [cursor, setCursor] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !scroller.current) return;
    cancelAnimationFrame(raf.current);
    drag.current = {
      active: true,
      startX: e.clientX,
      start: scroller.current.scrollLeft,
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
      moved: 0,
    };
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && section.current) {
      const r = section.current.getBoundingClientRect();
      cx.set(e.clientX - r.left);
      cy.set(e.clientY - r.top);
    }
    const d = drag.current;
    if (!d.active || !scroller.current) return;
    const now = performance.now();
    const dx = e.clientX - d.startX;
    d.moved = Math.max(d.moved, Math.abs(dx));
    scroller.current.scrollLeft = d.start - dx;
    d.v = (e.clientX - d.lastX) / Math.max(1, now - d.lastT);
    d.lastX = e.clientX;
    d.lastT = now;
  };
  const endDrag = () => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    setDragging(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let v = d.v * 16;
    const step = () => {
      if (!scroller.current || Math.abs(v) < 0.3) return;
      scroller.current.scrollLeft -= v;
      v *= 0.94;
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  return (
    <section ref={section} className="gstrip section-space" aria-labelledby="gstrip-title">
      <div className="container-wide gstrip-head">
        <div>
          <SectionCounter index={8} total={HOME_SECTIONS} label="Galerie" />
          <h2 id="gstrip-title" className="gstrip-title">
            <MaskLines>
              <span>Notre activité</span>
              <span className="text-outline">en images.</span>
            </MaskLines>
          </h2>
        </div>
        <Link to="/galerie" className="text-link">
          Voir la galerie <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <div
        ref={scroller}
        className={`gstrip-scroller ${dragging ? "is-dragging" : ""}`}
        role="region"
        aria-label="Photos de l’activité, défilement horizontal"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => e.pointerType === "mouse" && setCursor(true)}
        onPointerLeave={() => {
          setCursor(false);
          endDrag();
        }}
        onKeyDown={(e) => {
          if (!scroller.current) return;
          if (e.key === "ArrowRight") scroller.current.scrollBy({ left: 360, behavior: "smooth" });
          if (e.key === "ArrowLeft") scroller.current.scrollBy({ left: -360, behavior: "smooth" });
        }}
      >
        <ul className="gstrip-track">
          {STRIP.map((item, i) => {
            const photo = photoByPath(item.imagePath);
            if (!photo) return null;
            return (
              <li
                key={item.id}
                className="gstrip-item"
                style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
              >
                <Link
                  to="/galerie"
                  className="gstrip-link"
                  draggable={false}
                  onClick={(e) => {
                    if (drag.current.moved > 6) e.preventDefault();
                  }}
                >
                  <Photo photo={photo} alt={item.title} />
                  <span className="gstrip-caption">
                    <span className="mono">FIG. {pad(i + 10)}</span>
                    <strong>{item.title}</strong>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <motion.div
        className="gstrip-cursor"
        style={{ x: scx, y: scy }}
        animate={{ scale: cursor ? (dragging ? 0.82 : 1) : 0, opacity: cursor ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        aria-hidden="true"
      >
        Glisser
      </motion.div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 09 — Catalogue: 3D-tilted cover over concrete                               */
/* -------------------------------------------------------------------------- */

export function CatalogueTilt({ counter = true }: { counter?: boolean }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 120, damping: 16 });
  const sry = useSpring(ry, { stiffness: 120, damping: 16 });
  return (
    <section className="cat2" aria-labelledby="cat2-title">
      <div className="cat2-bg" aria-hidden="true">
        <Photo photo={photos.agglosPalette} alt="" />
      </div>
      <div className="container-wide cat2-grid">
        <div
          className="cat2-stage"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const r = e.currentTarget.getBoundingClientRect();
            ry.set(((e.clientX - r.left) / r.width - 0.5) * 26);
            rx.set(-((e.clientY - r.top) / r.height - 0.5) * 18);
          }}
          onPointerLeave={() => {
            rx.set(0);
            ry.set(0);
          }}
          aria-hidden="true"
        >
          <motion.div className="cat2-book" style={{ rotateX: srx, rotateY: sry }}>
            <div className="cat2-page cat2-page-3" />
            <div className="cat2-page cat2-page-2" />
            <div className="cat2-inner">
              <span className="mono">Fiche technique · Agglos</span>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="cat2-inner-row" />
              ))}
            </div>
            <div className="cat2-cover blueprint">
              <img src="/logo-daoud-building-blanc.png" alt="" className="cat2-logo" />
              <span className="cat2-cover-label mono">Catalogue</span>
              <span className="cat2-cover-title">Préfabriqué béton</span>
              <span className="cat2-cover-ranges mono">Agglos · Hourdis · Bordures · Pavés</span>
            </div>
          </motion.div>
          <div className="cat2-shadow" />
        </div>
        <div className="cat2-copy">
          {counter && <SectionCounter index={9} total={HOME_SECTIONS} label="Documentation" />}
          <h2 id="cat2-title" className="cat2-title">
            <MaskLines>
              <span>Toute notre</span>
              <span>production</span>
              <span className="text-outline">en un catalogue.</span>
            </MaskLines>
          </h2>
          <p className="lead">
            Les quatre gammes de préfabriqué béton, leurs formats et leurs caractéristiques, réunis
            dans un document à consulter ou à partager.
          </p>
          <div className="cat2-actions">
            <Magnetic>
              <a href={site.catalogue} className="btn btn-lg" download>
                <FileDown aria-hidden="true" /> Télécharger le catalogue (PDF)
              </a>
            </Magnetic>
            <Link to="/production" className="text-link">
              Voir les fiches techniques <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 10 — Final call to action (also used at the end of inner pages)             */
/* -------------------------------------------------------------------------- */

export function FinalCta({
  title,
  text = "Notre équipe est à votre écoute pour étudier votre besoin en matériaux, en préfabriqué béton ou en produits sur mesure.",
  search,
  photo = photos.stock,
  counter,
}: {
  title?: ReactNode;
  text?: string;
  search?: { gamme?: string; produit?: string; objet?: string };
  photo?: SitePhoto;
  counter?: { index: number; total: number };
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.15"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.72, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ["18%", "0%"]);
  return (
    <section ref={ref} className="fcta grain grain-dark" aria-labelledby="fcta-title">
      <div className="fcta-bg" aria-hidden="true">
        <ParallaxFrame amount={8} className="fcta-photo">
          <Photo photo={photo} tint="grade" alt="" />
        </ParallaxFrame>
      </div>
      <div className="fcta-inner container-wide">
        {counter && (
          <SectionCounter index={counter.index} total={counter.total} label="Contact" inverse />
        )}
        <motion.h2 id="fcta-title" className="fcta-title" style={{ scale, y }}>
          {title ?? (
            <>
              Parlons de <span className="text-outline-inverse">votre projet.</span>
            </>
          )}
        </motion.h2>
        <div className="fcta-bottom">
          <p className="fcta-text">{text}</p>
          <div className="fcta-actions">
            <Magnetic>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp btn-lg"
              >
                <WhatsAppIcon /> WhatsApp
              </a>
            </Magnetic>
            <Magnetic>
              <Link to="/contact" search={search ?? {}} className="btn btn-white btn-lg">
                Nous contacter <ArrowRight className="arrow" aria-hidden="true" />
              </Link>
            </Magnetic>
          </div>
        </div>
        <a href={telHref(site.telephone)} className="fcta-phone mono">
          <span className="fcta-phone-label">Téléphone</span>
          <span className="tabular-nums">{site.telephone}</span>
        </a>
      </div>
    </section>
  );
}
