import { useEffect, useState, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

import { box, boxCorners, fit, path, toScreen, type P3 } from "@/components/art/iso";

const L = 50;
const H = 20;
const W = 20;
const GAP = 1.3;
const COURSES = [5, 5, 4, 3, 2];

type Block = {
  x: number;
  y: number;
  course: number;
  order: number;
  tone: "blue" | "red" | "salmon" | "light";
};

function buildWall(): Block[] {
  const blocks: Block[] = [];
  let order = 0;
  COURSES.forEach((count, course) => {
    const offset = course % 2 ? L / 2 : 0;
    for (let i = 0; i < count; i++) {
      const x = offset + i * L;
      let tone: Block["tone"] = "blue";
      if (course === 4 && i === 1) tone = "red";
      else if (course === 3 && i === 2) tone = "salmon";
      else if (course === 2 && i === 0) tone = "light";
      blocks.push({ x, y: course * H, course, order: order++, tone });
    }
  });
  return blocks;
}

const WALL = buildWall();

const FILLS = {
  blue: { top: "#E3E4E0", front: "url(#hw-front)", side: "url(#hw-side)" },
  light: { top: "#E8E9E5", front: "#C9CBC6", side: "#A3A5A0" },
  red: { top: "#DFE0DC", front: "url(#hw-front)", side: "url(#hw-side)" },
  salmon: { top: "#E3E4E0", front: "#C4C6C1", side: "#9EA09B" },
} as const;

const VIEW = { w: 620, h: 560 };

export function HeroWall() {
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });
  const backX = useTransform(sx, (v) => v * -10);
  const backY = useTransform(sy, (v) => v * -8);
  const wallX = useTransform(sx, (v) => v * 8);
  const wallY = useTransform(sy, (v) => v * 6);

  useEffect(() => {
    setFine(window.matchMedia("(pointer: fine)").matches);
  }, []);

  const parallax = fine && !reduce;
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!parallax || event.pointerType !== "mouse") return;
    const r = event.currentTarget.getBoundingClientRect();
    mx.set((event.clientX - r.left) / r.width - 0.5);
    my.set((event.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const pts: P3[] = WALL.flatMap((b) => boxCorners(b.x, b.y, 0, L, H, W));
  const frame = fit(pts, { x: 110, y: 120, w: VIEW.w - 220, h: VIEW.h - 230 });
  // Orbit centred on the wall.
  const [cx, cy] = toScreen([137, 50, 10], frame);
  const rx = 268;
  const ry = 88;
  const back = `M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
  const front = `M${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}`;
  const backRed = `M${cx - rx + 22} ${cy + 10}A${rx - 18} ${ry - 8} 0 0 1 ${cx + rx - 14} ${cy + 8}`;
  const frontRed = `M${cx + rx - 14} ${cy + 8}A${rx - 18} ${ry - 8} 0 0 1 ${cx - rx + 22} ${cy + 10}`;
  const orbitDelay = 0.35 + WALL.length * 0.06;
  const draw = (d: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { duration: 1.1, delay: orbitDelay + d, ease: [0.65, 0, 0.35, 1] as const },
  });
  const shadow = path(
    [
      [-6, 0, -4],
      [262, 0, -4],
      [262, 0, W + 14],
      [-6, 0, W + 14],
    ],
    frame,
  );
  const ground: string[] = [];
  for (let x = -100; x <= 360; x += 40)
    ground.push(
      path(
        [
          [x, 0, -80],
          [x, 0, 120],
        ],
        frame,
        false,
      ),
    );
  for (let z = -80; z <= 120; z += 40)
    ground.push(
      path(
        [
          [-100, 0, z],
          [360, 0, z],
        ],
        frame,
        false,
      ),
    );

  return (
    <div className="hero-art" onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.svg
        className="hero-art-svg"
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label="Illustration : un mur d’agglos monté rang par rang, entouré de l’orbite du logo Daoud Building"
        style={parallax ? { x: backX, y: backY } : {}}
      >
        <defs>
          <linearGradient id="hw-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#C6C8C3" />
            <stop offset="1" stopColor="#ACAEA9" />
          </linearGradient>
          <linearGradient id="hw-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#999B96" />
            <stop offset="1" stopColor="#7F817C" />
          </linearGradient>
          <radialGradient id="hw-ground" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#0A2540" stopOpacity="0.12" />
            <stop offset="1" stopColor="#0A2540" stopOpacity="0" />
          </radialGradient>
          <filter id="hw-blur" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <mask id="hw-ground-mask">
            <ellipse cx={cx} cy={cy + 120} rx="300" ry="150" fill="url(#hw-ground-fade)" />
          </mask>
          <radialGradient id="hw-ground-fade">
            <stop offset="0.3" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </radialGradient>
        </defs>
        <g mask="url(#hw-ground-mask)">
          <path d={ground.join("")} className="hero-ground-grid" />
        </g>
        <path
          d={shadow}
          fill="#0A2540"
          opacity="0.25"
          filter="url(#hw-blur)"
          transform="translate(4 10)"
        />

        <g transform={`rotate(-8 ${cx} ${cy})`}>
          <motion.path d={back} className="orbit-blue" {...draw(0)} />
          <motion.path d={backRed} className="orbit-red" {...draw(0.2)} />
        </g>

        <motion.g style={parallax ? { x: wallX, y: wallY } : {}}>
          {WALL.map((block) => {
            const faces = box(block.x + GAP / 2, block.y + GAP / 2, 0, L - GAP, H - GAP, W);
            const fills = FILLS[block.tone];
            const cells = [0, 1].map((i) => {
              const x0 = block.x + 4 + i * 23;
              return path(
                [
                  [x0, block.y + H - GAP / 2, 4],
                  [x0 + 19, block.y + H - GAP / 2, 4],
                  [x0 + 19, block.y + H - GAP / 2, W - 4],
                  [x0, block.y + H - GAP / 2, W - 4],
                ],
                frame,
              );
            });
            const isLast = block.order === WALL.length - 1;
            const animation = {
              initial: { opacity: 0, y: isLast ? -120 : -48 },
              animate: { opacity: 1, y: 0 },
              transition: {
                delay: 0.25 + block.order * 0.06,
                duration: isLast ? 0.7 : 0.45,
                ease: [0.2, 0.9, 0.25, 1.05] as const,
              },
            };
            return (
              <motion.g key={block.order} {...animation}>
                <path d={path(faces.front, frame)} fill={fills.front} className="hero-block-face" />
                <path d={path(faces.side, frame)} fill={fills.side} className="hero-block-face" />
                <path d={path(faces.top, frame)} fill={fills.top} className="hero-block-face" />
                {cells.map((d, i) => (
                  <path key={i} d={d} className="hero-block-cell" />
                ))}
              </motion.g>
            );
          })}
        </motion.g>

        <g transform={`rotate(-8 ${cx} ${cy})`}>
          <motion.path d={front} className="orbit-blue" {...draw(0.55)} />
          <motion.path d={frontRed} className="orbit-red" {...draw(0.75)} />
        </g>
      </motion.svg>
    </div>
  );
}
