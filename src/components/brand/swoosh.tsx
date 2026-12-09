import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Orbit swoosh from the logo: a blue elliptic arc and a thinner red arc, drawn on view. */
export function Swoosh({ className, delay = 0.2 }: { className?: string; delay?: number }) {
  const draw = (d: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount: 0.6 },
    transition: { duration: 0.9, delay: delay + d, ease: [0.65, 0, 0.35, 1] as const },
  });
  return (
    <svg
      className={`swoosh ${className ?? ""}`}
      viewBox="0 0 200 28"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <motion.path
        className="swoosh-blue"
        d="M5 19C46 6 128 1 195 9"
        vectorEffect="non-scaling-stroke"
        {...draw(0)}
      />
      <motion.path
        className="swoosh-red"
        d="M22 25C70 16 140 14 186 18"
        vectorEffect="non-scaling-stroke"
        {...draw(0.25)}
      />
    </svg>
  );
}

/** Wrap a key word of a heading with the swoosh underneath. */
export function SwooshWord({ children, delay }: { children: ReactNode; delay?: number }) {
  return (
    <span className="swoosh-word">
      {children}
      <Swoosh {...(delay !== undefined ? { delay } : {})} />
    </span>
  );
}
