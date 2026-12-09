import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronRight, MapPin } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { BlockStack, Eyebrow } from "@/components/brand/block-stack";
import { ClipReveal, EASE_OUT, Fig, ParallaxFrame } from "@/components/fx";
import { Reveal } from "@/components/reveal";
import { SITE_COORDINATES } from "@/components/sections/hero";
import { CatalogueTilt, FinalCta } from "@/components/sections/home";
import { Photo } from "@/components/photo";
import type { SitePhoto } from "@/data/photos";
import { mapEmbedSrc, mapLinkHref } from "@/config/site";

/* -------------------------------------------------------------------------- */

export type Crumb = { label: string; to?: string; params?: Record<string, string> };

function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Fil d’Ariane" className="breadcrumb">
      <ol>
        <li>
          <Link to="/">Accueil</Link>
        </li>
        {crumbs.map((crumb) => (
          <li key={crumb.label}>
            <ChevronRight size={13} aria-hidden="true" />
            {crumb.to ? (
              <Link to={crumb.to} {...(crumb.params ? { params: crumb.params } : {})}>
                {crumb.label}
              </Link>
            ) : (
              <span aria-current="page">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Tells the header it sits over a dark, full-bleed intro while the page is at the top. */
function useDarkHero(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.setAttribute("data-hero-dark", "");
    return () => {
      root.removeAttribute("data-hero-dark");
    };
  }, [enabled]);
}

/**
 * Inner-page intro. With a photo (and no aside): full-bleed, navy-graded photo header with a
 * masked title, FIG caption and coordinates. With an aside (range pages): split layout.
 */
export function PageIntro({
  eyebrow,
  title,
  description,
  index,
  crumbs,
  children,
  aside,
  photo,
}: {
  eyebrow: string;
  /** Title; wrap the key word with <SwooshWord>. */
  title: ReactNode;
  description?: string;
  index?: string;
  crumbs: Crumb[];
  children?: ReactNode;
  aside?: ReactNode;
  /** Real photo used as the full-bleed background when no custom aside is given. */
  photo?: SitePhoto;
}) {
  const fullBleed = Boolean(photo && !aside);
  useDarkHero(fullBleed);

  if (photo && !aside) {
    return (
      <header className="pintro grain grain-dark">
        <div className="pintro-bg" aria-hidden="true">
          <ClipReveal from="up" trigger="load" duration={1.3} className="pintro-clip">
            <ParallaxFrame amount={10} className="pintro-photo">
              <Photo photo={photo} tint="grade" priority alt="" />
            </ParallaxFrame>
          </ClipReveal>
        </div>
        {index && (
          <span className="pintro-index" aria-hidden="true">
            {index}
          </span>
        )}
        <div className="pintro-inner container-wide">
          <Breadcrumb crumbs={crumbs} />
          <div className="pintro-bottom">
            <div className="pintro-copy">
              <p className="pintro-eyebrow mono">
                {index && <span>{index} / 05</span>}
                <span className="pintro-rule" aria-hidden="true" />
                {eyebrow}
              </p>
              <h1 className="pintro-title">
                <span className="pintro-mask">
                  <motion.span
                    className="pintro-title-inner"
                    initial={{ y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1.1, delay: 0.25, ease: EASE_OUT }}
                  >
                    {title}
                  </motion.span>
                </span>
              </h1>
            </div>
            <motion.div
              className="pintro-side"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.55, ease: EASE_OUT }}
            >
              {description && <p className="pintro-description">{description}</p>}
              {children}
            </motion.div>
          </div>
          <div className="pintro-strip">
            <Fig n={index ?? "00"}>{photo.alt}</Fig>
            <span className="mono">{SITE_COORDINATES} · Sidi Bibi</span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="page-intro grain blueprint-light">
      {index && (
        <span className="page-intro-index" aria-hidden="true">
          {index}
        </span>
      )}
      <div className="page-intro-inner container-wide">
        <Breadcrumb crumbs={crumbs} />
        <div className={`page-intro-grid${aside ? " has-aside" : ""}`}>
          <motion.div
            className="page-intro-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
          >
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1>{title}</h1>
            {description && <p className="lead page-intro-description">{description}</p>}
            {children}
          </motion.div>
          {aside ? (
            <div className="page-intro-aside">{aside}</div>
          ) : (
            <BlockStack variant="hero" className="page-intro-stack" />
          )}
        </div>
      </div>
    </header>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  inverse = false,
  action,
  id,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  inverse?: boolean;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <Reveal className={`section-heading${inverse ? " section-heading-inverse" : ""}`}>
      <div className="section-heading-copy">
        <Eyebrow className={inverse ? "eyebrow-inverse" : ""}>{eyebrow}</Eyebrow>
        <h2 {...(id ? { id } : {})}>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {action && <div className="section-heading-action">{action}</div>}
    </Reveal>
  );
}

/* -------------------------------------------------------------------------- */

/** Inner-page closing call to action: same full-viewport scene as the home page. */
export function CtaBand({
  title,
  text,
  search,
  photo,
}: {
  title?: ReactNode;
  text?: string;
  search?: { gamme?: string; produit?: string };
  photo?: SitePhoto;
}) {
  return (
    <FinalCta
      {...(title ? { title } : {})}
      {...(text ? { text } : {})}
      {...(search ? { search } : {})}
      {...(photo ? { photo } : {})}
    />
  );
}

/* -------------------------------------------------------------------------- */

export function CatalogueBand() {
  return <CatalogueTilt counter={false} />;
}

/* -------------------------------------------------------------------------- */

/** Google Maps embed (no API key), mounted only when it approaches the viewport. */
export function MapEmbed({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`map-embed crop-marks ${className ?? ""}`}>
      {visible ? (
        <iframe
          title="Localisation de Daoud Building à Sidi Bibi"
          src={mapEmbedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="map-placeholder blueprint-light">
          <MapPin aria-hidden="true" />
        </div>
      )}
      <a href={mapLinkHref} target="_blank" rel="noreferrer" className="map-open">
        <MapPin size={15} aria-hidden="true" /> Ouvrir dans Google Maps
      </a>
    </div>
  );
}
