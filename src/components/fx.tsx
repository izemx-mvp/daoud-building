import {
  Children,
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";

/*
 * Motion primitives of the art direction. Everything animates transform / opacity / clip-path
 * only. Reduced motion: <MotionConfig reducedMotion="user"> (site layout) skips transform
 * animations, and the CSS in styles.css ("Reduced motion") neutralises scroll-linked styles.
 */

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* -------------------------------------------------------------------------- */
/* Per-line mask reveal                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Each child is one line, revealed from below its own mask. `trigger="load"` animates on
 * mount (hero / page titles), `"view"` when scrolled into view.
 */
export function MaskLines({
  children,
  delay = 0,
  stagger = 0.09,
  trigger = "view",
  className,
}: {
  children: ReactNode;
  delay?: number;
  stagger?: number;
  trigger?: "load" | "view";
  className?: string;
}) {
  const lines = Children.toArray(children);
  const variants = {
    hidden: { y: "140%" },
    show: (i: number) => ({
      y: "0%",
      transition: { duration: 1, delay: delay + i * stagger, ease: EASE_OUT },
    }),
  };
  // The trigger sits on the wrapper: the lines themselves start outside their mask, where an
  // IntersectionObserver would never see them.
  return (
    <motion.span
      className="mask-lines"
      initial="hidden"
      {...(trigger === "load"
        ? { animate: "show" }
        : { whileInView: "show", viewport: { once: true, amount: 0.3 } })}
    >
      {lines.map((line, i) => (
        <span key={i} className={`mask-line ${className ?? ""}`}>
          <motion.span className="mask-line-inner" custom={i} variants={variants}>
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/* Scroll-linked word reveal (grey → navy) with inline photo pills            */
/* -------------------------------------------------------------------------- */

export type WordPiece = string | { pill: ReactNode; label: string };

function Word({
  progress,
  range,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  children: ReactNode;
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span className="wr-word" style={{ opacity }}>
      {children}
    </motion.span>
  );
}

export function WordReveal({
  pieces,
  className,
  as: Tag = "p",
}: {
  pieces: WordPiece[];
  className?: string;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const tokens: { node: ReactNode; key: string }[] = [];
  pieces.forEach((piece, p) => {
    if (typeof piece === "string") {
      piece
        .split(/\s+/)
        .filter(Boolean)
        .forEach((word, w) => tokens.push({ node: word, key: `${p}-${w}` }));
    } else {
      tokens.push({
        node: (
          <span className="wr-pill" role="img" aria-label={piece.label}>
            {piece.pill}
          </span>
        ),
        key: `${p}-pill`,
      });
    }
  });
  const n = tokens.length;
  return (
    <Tag ref={ref} className={`word-reveal ${className ?? ""}`}>
      {tokens.map((token, i) => (
        <span key={token.key}>
          <Word progress={scrollYProgress} range={[i / n, Math.min(1, (i + 2) / n)]}>
            {token.node}
          </Word>{" "}
        </span>
      ))}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* Magnetic wrapper                                                            */
/* -------------------------------------------------------------------------- */

export function Magnetic({
  children,
  strength = 0.28,
  max = 14,
  className,
}: {
  children: ReactNode;
  strength?: number;
  max?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.6 });
  const clamp = (v: number) => Math.max(-max, Math.min(max, v));
  return (
    <motion.span
      ref={ref}
      className={`magnetic ${className ?? ""}`}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || prefersReduced() || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set(clamp((e.clientX - (r.left + r.width / 2)) * strength));
        y.set(clamp((e.clientY - (r.top + r.height / 2)) * strength));
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/* Parallax inside a frame                                                     */
/* -------------------------------------------------------------------------- */

/** Moves its content by ±`amount` (% of its height) while the frame crosses the viewport. */
export function ParallaxFrame({
  children,
  amount = 8,
  className,
  style,
}: {
  children: ReactNode;
  amount?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${amount}%`, `${amount}%`]);
  return (
    <div ref={ref} className={`parallax-frame ${className ?? ""}`} style={style}>
      <motion.div className="parallax-inner" style={{ y, scale: 1 + (amount * 2.2) / 100 }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Element translated by `speed` px over its scroll crossing (depth layers). */
export function Depth({
  children,
  speed = 80,
  className,
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  return (
    <motion.div ref={ref} className={`depth ${className ?? ""}`} style={{ y }}>
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Clip-path reveal                                                            */
/* -------------------------------------------------------------------------- */

const CLIPS = {
  up: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
  down: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
  left: ["inset(0% 0% 0% 100%)", "inset(0% 0% 0% 0%)"],
  right: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"],
  arch: ["inset(45% 30% 0% 30% round 999px 999px 0 0)", "inset(0% 0% 0% 0% round 999px 999px 0 0)"],
} as const;

export function ClipReveal({
  children,
  from = "up",
  delay = 0,
  duration = 1.2,
  trigger = "view",
  className,
  style,
}: {
  children: ReactNode;
  from?: keyof typeof CLIPS;
  delay?: number;
  duration?: number;
  trigger?: "load" | "view";
  className?: string;
  style?: MotionStyle;
}) {
  const [start, end] = CLIPS[from];
  const wrapper = useRef<HTMLDivElement>(null);
  // IntersectionObserver honours clip-path, so a fully clipped element never "enters" the
  // viewport: observe an unclipped wrapper and clip an inner layer instead.
  const inView = useInView(wrapper, { once: true, amount: 0.2 });
  if (trigger === "load") {
    return (
      <motion.div
        className={`clip-reveal ${className ?? ""}`}
        style={style ?? {}}
        initial={{ clipPath: start }}
        animate={{ clipPath: end }}
        transition={{ duration, delay, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div ref={wrapper} className={className} style={style ?? {}}>
      <motion.div
        className="clip-reveal clip-reveal-inner"
        initial={{ clipPath: start }}
        animate={inView ? { clipPath: end } : { clipPath: start }}
        transition={{ duration, delay, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Hairline drawn on scroll                                                    */
/* -------------------------------------------------------------------------- */

export function DrawRule({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.span
      aria-hidden="true"
      className={`draw-rule ${className ?? ""}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 1.1, delay, ease: EASE_OUT }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Outlined marquee reacting to scroll velocity                                */
/* -------------------------------------------------------------------------- */

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

export function VelocityMarquee({
  items,
  speed = 2.4,
  className,
}: {
  items: string[];
  /** Base speed, in % of the track per second. */
  speed?: number;
  className?: string;
}) {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);
  const direction = useRef(-1);
  const reduced = useRef(false);
  useEffect(() => {
    reduced.current = prefersReduced();
  }, []);
  useAnimationFrame((_, delta) => {
    if (reduced.current) return;
    const f = factor.get();
    if (f < 0) direction.current = 1;
    else if (f > 0) direction.current = -1;
    const move = direction.current * speed * (delta / 1000) * (1 + Math.abs(f));
    base.set(base.get() + move);
  });
  const row = (hidden: boolean) => (
    <span className="vm-row" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span key={i} className={`vm-item ${i % 2 ? "vm-solid" : ""}`}>
          {item}
          <i aria-hidden="true" />
        </span>
      ))}
    </span>
  );
  return (
    <div className={`velocity-marquee ${className ?? ""}`}>
      <motion.div className="vm-track" style={{ x }}>
        {row(false)}
        {row(true)}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Technical micro-details                                                     */
/* -------------------------------------------------------------------------- */

export function SectionCounter({
  index,
  total,
  label,
  inverse = false,
}: {
  index: number;
  total: number;
  label: string;
  inverse?: boolean;
}) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <p className={`section-counter mono ${inverse ? "is-inverse" : ""}`}>
      <span className="section-counter-num">
        {pad(index)} <span aria-hidden="true">/</span>
        <span className="sr-only"> sur </span> {pad(total)}
      </span>
      <span className="section-counter-rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}

export function Fig({
  n,
  children,
  className,
}: {
  n: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`fig mono ${className ?? ""}`}>
      FIG. {n} — {children}
    </span>
  );
}

export function VerticalLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`vertical-label mono ${className ?? ""}`} aria-hidden="true">
      {children}
    </span>
  );
}
