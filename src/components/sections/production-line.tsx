import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import { Fig, MaskLines, SectionCounter } from "@/components/fx";
import { Photo } from "@/components/photo";
import { productionSteps } from "@/data/company";
import { photos, type SitePhoto } from "@/data/photos";

type StepId = (typeof productionSteps)[number]["id"];

/** Station drawings in local coordinates (220 × 260, conveyor surface at y = 240). */
function Station({ id }: { id: StepId }) {
  switch (id) {
    case "moulage":
      return (
        <g>
          <path d="M60 20H160L132 88H88Z" className="st-fill" />
          <path d="M100 88h20v34h-20z" className="st-line" />
          <rect x="40" y="128" width="140" height="66" className="st-fill" />
          <rect x="56" y="142" width="48" height="38" className="st-cavity" />
          <rect x="116" y="142" width="48" height="38" className="st-cavity" />
          <path d="M72 44h76M80 62h60" className="st-line st-faint" />
        </g>
      );
    case "vibrocompactage":
      return (
        <g>
          <rect x="34" y="26" width="152" height="30" className="st-fill" />
          <path d="M50 56v184M170 56v184" className="st-line st-thick" />
          <rect x="100" y="56" width="20" height="74" className="st-fill" />
          <rect x="66" y="130" width="88" height="18" className="st-fill st-accent" />
          <path d="M10 214l8-8 8 8 8-8 8 8M178 214l8-8 8 8 8-8 8 8" className="st-line st-wave" />
          <path d="M110 160v30M98 178l12 12 12-12" className="st-line st-faint" />
        </g>
      );
    case "sechage":
      return (
        <g>
          <path
            d="M70 26c8-8 8-16 0-24M110 26c8-8 8-16 0-24M150 26c8-8 8-16 0-24"
            className="st-line st-wave"
          />
          <rect x="30" y="38" width="160" height="164" className="st-frame" />
          <path d="M30 94h160M30 148h160" className="st-line" />
          {[44, 92, 140].map((x) => (
            <g key={x}>
              <rect x={x} y="70" width="36" height="22" className="st-block" />
              <rect x={x} y="124" width="36" height="22" className="st-block" />
              <rect x={x} y="178" width="36" height="22" className="st-block" />
            </g>
          ))}
        </g>
      );
    case "palettisation":
      return (
        <g>
          <path d="M20 26h120v20M140 46v34" className="st-line st-thick" />
          <rect x="120" y="80" width="40" height="12" className="st-fill st-accent" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={36 + col * 50 + (row % 2 ? 12 : 0) - (row % 2 && col === 2 ? 12 : 0)}
                y={202 - row * 26}
                width={row % 2 && col === 2 ? 36 : 46}
                height="22"
                className="st-block"
              />
            )),
          )}
          <rect x="28" y="226" width="164" height="12" className="st-pallet" />
        </g>
      );
  }
}

const STATION_X = [170, 460, 750, 1040];

/** Visual of each step: the real photo when there is one, otherwise the blueprint drawing. */
const STEP_VISUAL: Record<StepId, { photo?: SitePhoto; fig: string }> = {
  moulage: { photo: photos.centrale, fig: "Centrale à béton et silos" },
  vibrocompactage: { fig: "Presse de vibrocompactage — schéma" },
  sechage: { fig: "Séchage des produits démoulés — schéma" },
  palettisation: { photo: photos.robot, fig: "Robot de palettisation" },
};

function StepDrawing({ id }: { id: StepId }) {
  return (
    <svg viewBox="-20 -10 260 270" className="pl2-drawing" aria-hidden="true">
      <path d="M-20 240H240" className="st-line st-faint" />
      <Station id={id} />
    </svg>
  );
}

function StepPanel({ step, index }: { step: (typeof productionSteps)[number]; index: number }) {
  const visual = STEP_VISUAL[step.id];
  return (
    <article className="pl2-panel" aria-labelledby={`pl2-${step.id}`}>
      <span className="pl2-num" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="pl2-visual">
        {visual.photo ? (
          <Photo photo={visual.photo} tint="grade" />
        ) : (
          <div className="pl2-blueprint blueprint">
            <StepDrawing id={step.id} />
          </div>
        )}
        <Fig n={`0${index + 2}`} className="pl2-fig">
          {visual.fig}
        </Fig>
      </div>
      <div className="pl2-copy">
        <p className="pl2-step mono">
          Étape {String(index + 1).padStart(2, "0")} /{" "}
          {String(productionSteps.length).padStart(2, "0")}
        </p>
        <h3 id={`pl2-${step.id}`}>{step.title}</h3>
        <p>{step.text}</p>
      </div>
    </article>
  );
}

/**
 * Pinned horizontal scroll on navy (desktop, motion allowed). On small screens and with reduced
 * motion the CSS turns it into vertical panels with sticky numbers (no pinning).
 */
export function ProductionLine({
  counter,
}: {
  /** Section counter, e.g. { index: 4, total: 10 }. */
  counter?: { index: number; total: number };
}) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (v) => -v * distance);
  const rail = useTransform(scrollYProgress, [0.04, 0.96], ["0%", "100%"]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="pl2 navy-band grain grain-dark"
      aria-labelledby="pl2-title"
      style={{ ["--pl2-distance" as string]: `${distance}px` }}
    >
      <div className="pl2-sticky">
        <motion.div ref={track} className="pl2-track" style={{ x }}>
          <div className="pl2-intro">
            {counter && (
              <SectionCounter
                index={counter.index}
                total={counter.total}
                label="Notre unité"
                inverse
              />
            )}
            <h2 id="pl2-title">
              <MaskLines>
                <span>De la matière</span>
                <span className="pl2-title-soft">au produit fini.</span>
              </MaskLines>
            </h2>
            <p>
              Notre unité industrielle à Sidi Bibi enchaîne quatre grandes étapes pour fabriquer nos
              produits préfabriqués en béton.
            </p>
            <p className="pl2-hint mono" aria-hidden="true">
              Faites défiler <span>→</span>
            </p>
          </div>
          {productionSteps.map((step, i) => (
            <StepPanel key={step.id} step={step} index={i} />
          ))}
        </motion.div>
        <div className="pl2-rail container-wide" aria-hidden="true">
          <div className="pl2-rail-line">
            <motion.span className="pl2-rail-fill" style={{ width: rail }} />
            <motion.span className="pl2-rail-block" style={{ left: rail }} />
          </div>
          <ol className="pl2-rail-labels mono">
            {productionSteps.map((step, i) => (
              <li key={step.id}>
                {String(i + 1).padStart(2, "0")} · {step.title}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
