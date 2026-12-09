import type { ReactNode } from "react";

import { box, boxCorners, fit, path, toScreen, type Frame, type P3 } from "@/components/art/iso";

export type Palette = "blue" | "light" | "concrete" | "navy" | "red" | "salmon" | "sheet";

export const PALETTES: Record<Palette, { top: string; front: string; side: string }> = {
  blue: { top: "#C9DCF0", front: "#1A78C2", side: "#0A4C86" },
  light: { top: "#EEF4FA", front: "#B9D3EE", side: "#8FB4DC" },
  concrete: { top: "#F4F5F7", front: "#DCE1E7", side: "#B9C2CC" },
  navy: { top: "#2D4C70", front: "#0F3156", side: "#0A2540" },
  red: { top: "#F27D81", front: "#E2232A", side: "#B5191F" },
  salmon: { top: "#FCE0D5", front: "#F6B8A0", side: "#E3967B" },
  sheet: { top: "#0B6BB5", front: "#0A5A99", side: "#084A80" },
};

export type SceneBox = {
  kind: "box";
  at: P3;
  size: P3; // l (x), h (y), w (z)
  palette: Palette;
  depth?: number;
  /** Draw horizontal course lines on the front & side faces (stacked blocks). */
  courses?: number;
  hideTop?: boolean;
};

export type SceneCustom = {
  kind: "custom";
  depth: number;
  points: P3[];
  render: (f: Frame) => ReactNode;
};

export type SceneItem = SceneBox | SceneCustom;

const depthOf = (item: SceneItem) =>
  item.kind === "custom" ? item.depth : (item.depth ?? item.at[0] + item.at[2] + item.at[1] * 0.01);

function renderBox(item: SceneBox, f: Frame) {
  const [x, y, z] = item.at;
  const [l, h, w] = item.size;
  const faces = box(x, y, z, l, h, w);
  const pal = PALETTES[item.palette];
  const lines: string[] = [];
  if (item.courses && item.courses > 1) {
    for (let i = 1; i < item.courses; i++) {
      const yy = y + (h * i) / item.courses;
      lines.push(
        path(
          [
            [x, yy, z + w],
            [x + l, yy, z + w],
            [x + l, yy, z],
          ],
          f,
          false,
        ),
      );
    }
  }
  return (
    <g className="scene-box">
      <path d={path(faces.front, f)} fill={pal.front} />
      <path d={path(faces.side, f)} fill={pal.side} />
      {!item.hideTop && <path d={path(faces.top, f)} fill={pal.top} />}
      {lines.map((d, i) => (
        <path key={i} d={d} className="scene-course" />
      ))}
    </g>
  );
}

export function IsoScene({
  items,
  className,
  label,
  view = { w: 480, h: 360 },
  pad = 24,
  defs,
  background,
}: {
  items: SceneItem[];
  className?: string | undefined;
  label: string;
  view?: { w: number; h: number };
  pad?: number;
  defs?: ReactNode;
  background?: (f: Frame) => ReactNode;
}) {
  const points: P3[] = items.flatMap((item) =>
    item.kind === "box"
      ? boxCorners(item.at[0], item.at[1], item.at[2], ...item.size)
      : item.points,
  );
  const frame = fit(points, { x: pad, y: pad, w: view.w - pad * 2, h: view.h - pad * 2 });
  const sorted = [...items].sort((a, b) => depthOf(a) - depthOf(b));
  return (
    <svg
      className={`iso-scene ${className ?? ""}`}
      viewBox={`0 0 ${view.w} ${view.h}`}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      {defs && <defs>{defs}</defs>}
      {background?.(frame)}
      {sorted.map((item, i) => (
        <g key={i}>{item.kind === "box" ? renderBox(item, frame) : item.render(frame)}</g>
      ))}
    </svg>
  );
}

/** Points of a circle lying in a plane parallel to the front face (constant z). */
export function circleZ(cx: number, cy: number, z: number, r: number, steps = 20): P3[] {
  return Array.from({ length: steps }, (_, i) => {
    const t = (i / steps) * Math.PI * 2;
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z] as P3;
  });
}

export function line(a: P3, b: P3, f: Frame) {
  const A = toScreen(a, f);
  const B = toScreen(b, f);
  return `M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
}
