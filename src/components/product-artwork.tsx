import { motion } from "framer-motion";
import { useId } from "react";

import { box, fit, iso, path, safeId, toScreen, type Frame, type P3 } from "@/components/art/iso";
import { getProductsInCategory, type Product, type ProductCategory } from "@/data/products";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type Tone =
  | "top"
  | "top-alt"
  | "front"
  | "side"
  | "mid"
  | "hole"
  | "hole-front"
  | "hole-side"
  | "paver-top"
  | "paver-top-alt"
  | "paver-front"
  | "paver-side";

type Face = { pts: P3[]; tone: Tone; clip?: number };
type Dim = { a: P3; b: P3; off: P3; label: string };
type Geometry = { faces: Face[]; clips: P3[][]; dims: Dim[]; footprint: P3[]; joints?: boolean };

export type ArtworkVariant = "compact" | "full" | "hero";

const artworkLabels: Record<ProductCategory, string> = {
  agglos: "Agglo en béton",
  hourdis: "Hourdis en béton",
  bordures: "Bordure en béton",
  paves: "Pavés en béton",
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Numbers found in a dimension string: "07 × 20 × 50 cm" → [7, 20, 50]. */
function nums(value: string | undefined): number[] {
  if (!value) return [];
  return (value.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(",", ".")));
}

const cm = (n: number) => `${String(n).replace(".", ",")} cm`;

function defaultProduct(category: ProductCategory): Product | undefined {
  const list = getProductsInCategory(category);
  return list[list.length - 1] ?? list[0];
}

/* -------------------------------------------------------------------------- */
/* Geometry per range                                                         */
/* -------------------------------------------------------------------------- */

function aggloGeometry(product: Product | undefined): Geometry {
  const [W = 20, H = 20, L = 50] = nums(product?.dimensions);
  const b = box(0, 0, 0, L, H, W);
  const faces: Face[] = [
    { pts: b.front, tone: "front" },
    { pts: b.side, tone: "side" },
    { pts: b.top, tone: "top" },
  ];
  const clips: P3[][] = [];
  const web = Math.max(1.4, W * 0.17);
  const webX = 3;
  const cell = (L - webX * 3) / 2;
  for (let i = 0; i < 2; i++) {
    const x0 = webX + i * (cell + webX);
    const x1 = x0 + cell;
    const z0 = web;
    const z1 = W - web;
    const hole: P3[] = [
      [x0, H, z0],
      [x1, H, z0],
      [x1, H, z1],
      [x0, H, z1],
    ];
    clips.push(hole);
    const clip = clips.length - 1;
    faces.push({ pts: hole, tone: "hole" });
    faces.push({
      pts: [
        [x0, H, z0],
        [x0, H, z1],
        [x0, 0, z1],
        [x0, 0, z0],
      ],
      tone: "hole-side",
      clip,
    });
    faces.push({
      pts: [
        [x0, H, z0],
        [x1, H, z0],
        [x1, 0, z0],
        [x0, 0, z0],
      ],
      tone: "hole-front",
      clip,
    });
  }
  const k = Math.max(L, H, W) * 0.13;
  return {
    faces,
    clips,
    footprint: [
      [0, 0, 0],
      [L, 0, 0],
      [L, 0, W],
      [0, 0, W],
    ],
    dims: product
      ? [
          { a: [0, 0, W], b: [L, 0, W], off: [0, 0, k], label: cm(L) },
          { a: [0, 0, W], b: [0, H, W], off: [-k, 0, 0], label: cm(H) },
          { a: [L, 0, 0], b: [L, 0, W], off: [k, 0, 0], label: cm(W) },
        ]
      : [],
  };
}

function hourdisGeometry(product: Product | undefined): Geometry {
  const [H = 16, W = 20, L = 53] = nums(product?.dimensions);
  const b = box(0, 0, 0, W, H, L);
  const faces: Face[] = [
    { pts: b.side, tone: "side" },
    { pts: b.top, tone: "top" },
    { pts: b.front, tone: "front" },
  ];
  const clips: P3[][] = [];
  const wall = nums(product?.wall)[0];
  const web = wall ? wall / 10 : 1.7;
  const cw = (W - web * 4) / 3;
  const y0 = web * 1.2;
  const y1 = H - web * 1.2;
  for (let i = 0; i < 3; i++) {
    const x0 = web + i * (cw + web);
    const x1 = x0 + cw;
    const c = Math.min(1.4, cw * 0.18);
    const hole: P3[] = [
      [x0 + c, y0, L],
      [x1 - c, y0, L],
      [x1, y0 + c, L],
      [x1, y1 - c, L],
      [x1 - c, y1, L],
      [x0 + c, y1, L],
      [x0, y1 - c, L],
      [x0, y0 + c, L],
    ];
    clips.push(hole);
    const clip = clips.length - 1;
    faces.push({ pts: hole, tone: "hole" });
    faces.push({
      pts: [
        [x0, y0, L],
        [x0, y1, L],
        [x0, y1, 0],
        [x0, y0, 0],
      ],
      tone: "hole-side",
      clip,
    });
    faces.push({
      pts: [
        [x0, y0, L],
        [x1, y0, L],
        [x1, y0, 0],
        [x0, y0, 0],
      ],
      tone: "hole-front",
      clip,
    });
  }
  const k = Math.max(L, H, W) * 0.12;
  return {
    faces,
    clips,
    footprint: [
      [0, 0, 0],
      [W, 0, 0],
      [W, 0, L],
      [0, 0, L],
    ],
    dims: product
      ? [
          { a: [0, 0, L], b: [W, 0, L], off: [0, 0, k], label: cm(W) },
          { a: [0, 0, L], b: [0, H, L], off: [-k, 0, 0], label: cm(H) },
          { a: [W, 0, 0], b: [W, 0, L], off: [k, 0, 0], label: cm(L) },
        ]
      : [],
  };
}

function bordureGeometry(product: Product | undefined): Geometry {
  const chamfered = product?.slug !== "bordure-t2";
  let W = 15;
  let L = 100;
  let H = 25;
  let knownWidth = true;
  if (product?.slug === "bordure-t2") {
    [W = 15, L = 100, H = 25] = nums(product.dimensions);
  } else {
    L = nums(product?.length)[0] ?? 100;
    H = nums(product?.height)[0] ?? 28;
    knownWidth = false;
  }
  const ch = chamfered ? Math.min(W, H) * 0.3 : 0;
  // Profile in the (z, y) plane, counter-clockwise.
  const profile: [number, number][] = chamfered
    ? [
        [0, 0],
        [W, 0],
        [W, H - ch],
        [W - ch, H],
        [0, H],
      ]
    : [
        [0, 0],
        [W, 0],
        [W, H],
        [0, H],
      ];
  const faces: Face[] = [];
  for (let i = 0; i < profile.length; i++) {
    const [z1, y1] = profile[i]!;
    const [z2, y2] = profile[(i + 1) % profile.length]!;
    // Outward normal of a CCW polygon in (z, y): (dy, -dz).
    const nz = y2 - y1;
    const ny = -(z2 - z1);
    if (nz + ny <= 0) continue;
    const tone: Tone = ny > 0 && nz > 0 ? "mid" : ny > 0 ? "top" : "front";
    faces.push({
      pts: [
        [0, y1, z1],
        [L, y1, z1],
        [L, y2, z2],
        [0, y2, z2],
      ],
      tone,
    });
  }
  faces.push({ pts: profile.map(([z, y]) => [L, y, z] as P3), tone: "side" });
  const k = 9;
  const dims: Dim[] = [];
  if (product) {
    dims.push({ a: [0, 0, W], b: [L, 0, W], off: [0, 0, k * 1.2], label: cm(L) });
    dims.push({ a: [L, 0, 0], b: [L, H, 0], off: [k * 0.8, 0, -k * 0.8], label: cm(H) });
    if (knownWidth) dims.push({ a: [L, 0, 0], b: [L, 0, W], off: [k * 0.9, 0, 0], label: cm(W) });
  }
  return {
    faces,
    clips: [],
    footprint: [
      [0, 0, 0],
      [L, 0, 0],
      [L, 0, W],
      [0, 0, W],
    ],
    dims,
  };
}

type Paver = { poly: [number, number][]; full: boolean };

function paverLayout(
  slug: string | undefined,
  a: number,
  b: number,
): { pavers: Paver[]; P: number; Q: number } {
  const pavers: Paver[] = [];
  const rect = (x0: number, z0: number, x1: number, z1: number, P: number, Q: number) => {
    const cx0 = Math.max(0, x0);
    const cz0 = Math.max(0, z0);
    const cx1 = Math.min(P, x1);
    const cz1 = Math.min(Q, z1);
    if (cx1 - cx0 < 0.5 || cz1 - cz0 < 0.5) return;
    const full = cx0 === x0 && cz0 === z0 && cx1 === x1 && cz1 === z1;
    pavers.push({
      poly: [
        [cx0, cz0],
        [cx1, cz0],
        [cx1, cz1],
        [cx0, cz1],
      ],
      full,
    });
  };

  if (slug === "pave-holanda") {
    const u = a / 2;
    const P = u * 8;
    const Q = u * 6;
    for (let j = -8; j < 8; j++)
      for (let k = -12; k < 20; k++) {
        const bx = k * u + j * 2 * u;
        const bz = k * u - j * 2 * u;
        rect(bx, bz, bx + 2 * u, bz + u, P, Q);
        rect(bx, bz + u, bx + u, bz + 3 * u, P, Q);
      }
    return { pavers, P, Q };
  }

  if (slug === "pave-behaton") {
    const X = b; // width (16)
    const L = a; // length (19)
    const n = X * 0.16;
    const f = L / 4;
    const cols = 6;
    const P = cols * (X - n) + n;
    const Q = L * 3.5;
    for (let c = 0; c < cols; c++)
      for (let r = -1; r < 5; r++) {
        const x0 = c * (X - n);
        const z0 = r * L + (c % 2 ? L / 2 : 0);
        if (z0 < 0 || z0 + L > Q) continue;
        pavers.push({
          poly: [
            [x0, z0],
            [x0 + X, z0],
            [x0 + X, z0 + f],
            [x0 + X - n, z0 + f],
            [x0 + X - n, z0 + L - f],
            [x0 + X, z0 + L - f],
            [x0 + X, z0 + L],
            [x0, z0 + L],
            [x0, z0 + L - f],
            [x0 + n, z0 + L - f],
            [x0 + n, z0 + f],
            [x0, z0 + f],
          ],
          full: true,
        });
      }
    return { pavers, P, Q };
  }

  // Pavé Uni — wavy "S" interlocking pavers. Long edges follow the same wave (period a / 2)
  // so each row nests into the next, laid in stretcher bond.
  const P = a * 4;
  const Q = b * 6;
  const amp = b * 0.16;
  const wave = (x: number) => amp * Math.sin((x / (a / 2)) * Math.PI * 2);
  const steps = 12;
  for (let row = 0; row < 6; row++) {
    const offset = row % 2 ? a / 2 : 0;
    const z0 = row * b;
    for (let k = -1; k < 5; k++) {
      const x0 = k * a - offset;
      const x1 = x0 + a;
      const cx0 = Math.max(x0, 0);
      const cx1 = Math.min(x1, P);
      if (cx1 - cx0 < 0.5) continue;
      const xs = Array.from({ length: steps + 1 }, (_, i) => cx0 + ((cx1 - cx0) * i) / steps);
      const top = xs.map((x) => [x, z0 + wave(x)] as [number, number]);
      const bottom = [...xs].reverse().map((x) => [x, z0 + b + wave(x)] as [number, number]);
      pavers.push({ poly: [...top, ...bottom], full: cx0 === x0 && cx1 === x1 });
    }
  }
  return { pavers, P, Q };
}

function paveGeometry(product: Product | undefined, thickness: string | undefined): Geometry {
  const slug = product?.slug ?? "pave-holanda";
  const [a = 19, b = 9] = nums(product?.dimensions ?? "19 × 9");
  const t = nums(thickness ?? product?.thickness?.[0] ?? "8")[0] ?? 8;
  const { pavers, P, Q } = paverLayout(slug, a, b);

  const sorted = pavers
    .map((p, i) => {
      const cx = p.poly.reduce((s, [x]) => s + x, 0) / p.poly.length;
      const cz = p.poly.reduce((s, [, z]) => s + z, 0) / p.poly.length;
      return { ...p, i, depth: cx + cz };
    })
    .sort((m, n) => m.depth - n.depth);

  const faces: Face[] = [];
  for (const paver of sorted) {
    const poly = paver.poly;
    let area = 0;
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i]!;
      const [x2, z2] = poly[(i + 1) % poly.length]!;
      area += x1 * z2 - x2 * z1;
    }
    const sign = area >= 0 ? 1 : -1;
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i]!;
      const [x2, z2] = poly[(i + 1) % poly.length]!;
      // Outward normal in the (x, z) plane.
      const nx = (z2 - z1) * sign;
      const nz = -(x2 - x1) * sign;
      if (nx + nz <= 0) continue;
      faces.push({
        pts: [
          [x1, 0, z1],
          [x2, 0, z2],
          [x2, t, z2],
          [x1, t, z1],
        ],
        tone: nz > nx ? "paver-front" : "paver-side",
      });
    }
    faces.push({
      pts: poly.map(([x, z]) => [x, t, z] as P3),
      tone: (paver.i * 7) % 5 === 0 ? "paver-top-alt" : "paver-top",
    });
  }

  const dims: Dim[] = [];
  if (product) {
    const front = [...sorted].reverse().find((p) => p.full);
    if (front) {
      const xs = front.poly.map(([x]) => x);
      const zs = front.poly.map(([, z]) => z);
      const x0 = Math.min(...xs);
      const x1 = Math.max(...xs);
      const z0 = Math.min(...zs);
      const z1 = Math.max(...zs);
      const label = (size: number) => cm(Math.abs(size - a) <= Math.abs(size - b) ? a : b);
      const k = Math.max(P, Q) * 0.09;
      dims.push({ a: [x0, t, z1], b: [x1, t, z1], off: [0, 0, Q - z1 + k], label: label(x1 - x0) });
      dims.push({ a: [x1, t, z0], b: [x1, t, z1], off: [P - x1 + k, 0, 0], label: label(z1 - z0) });
    }
    dims.push({ a: [0, 0, Q], b: [0, t, Q], off: [-Math.max(P, Q) * 0.09, 0, 0], label: cm(t) });
  }

  return {
    faces,
    clips: [],
    footprint: [
      [0, 0, 0],
      [P, 0, 0],
      [P, 0, Q],
      [0, 0, Q],
    ],
    dims,
    joints: true,
  };
}

function geometryFor(
  category: ProductCategory,
  product: Product | undefined,
  thickness?: string,
): Geometry {
  switch (category) {
    case "agglos":
      return aggloGeometry(product);
    case "hourdis":
      return hourdisGeometry(product);
    case "bordures":
      return bordureGeometry(product);
    case "paves":
      return paveGeometry(product, thickness);
  }
}

/* -------------------------------------------------------------------------- */
/* Shared SVG defs                                                            */
/* -------------------------------------------------------------------------- */

export function ArtDefs({ id, grain = true }: { id: string; grain?: boolean }) {
  return (
    <defs>
      <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#E6E7E3" />
        <stop offset="1" stopColor="#CDCFCA" />
      </linearGradient>
      <linearGradient id={`${id}-top-alt`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#DADBD7" />
        <stop offset="1" stopColor="#C2C4BF" />
      </linearGradient>
      <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#C2C4BF" />
        <stop offset="1" stopColor="#A7A9A4" />
      </linearGradient>
      <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9A9C97" />
        <stop offset="1" stopColor="#80827D" />
      </linearGradient>
      <linearGradient id={`${id}-mid`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#CFD1CC" />
        <stop offset="1" stopColor="#B7B9B4" />
      </linearGradient>
      <linearGradient id={`${id}-shadow-grad`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C2127" stopOpacity="0.3" />
        <stop offset="1" stopColor="#0A2540" stopOpacity="0" />
      </linearGradient>
      <filter id={`${id}-blur`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
      {grain && (
        <pattern id={`${id}-grain`} width="23" height="23" patternUnits="userSpaceOnUse">
          {GRAIN_DOTS.map(([x, y, r, light], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              fill={light ? "#ffffff" : "#33352F"}
              opacity={light ? 0.4 : 0.32}
            />
          ))}
        </pattern>
      )}
    </defs>
  );
}

// Deterministic speckles for the concrete texture.
const GRAIN_DOTS: [number, number, number, boolean][] = Array.from({ length: 26 }, (_, i) => {
  const x = (i * 37.7) % 23;
  const y = (i * 53.3 + (i % 3) * 7) % 23;
  const r = 0.35 + ((i * 13) % 5) * 0.09;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(r * 100) / 100, i % 3 === 0];
});

const TONE_FILL: Record<Tone, (id: string) => string> = {
  top: (id) => `url(#${id}-top)`,
  "top-alt": (id) => `url(#${id}-top-alt)`,
  front: (id) => `url(#${id}-front)`,
  side: (id) => `url(#${id}-side)`,
  mid: (id) => `url(#${id}-mid)`,
  hole: () => "#2B2E31",
  "hole-front": () => "#46494A",
  "hole-side": () => "#5A5D5D",
  "paver-top": (id) => `url(#${id}-top)`,
  "paver-top-alt": (id) => `url(#${id}-top-alt)`,
  "paver-front": (id) => `url(#${id}-front)`,
  "paver-side": (id) => `url(#${id}-side)`,
};

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

const VIEW = { w: 400, h: 300 };

export function ProductArtwork({
  category,
  product,
  variant = "compact",
  thickness,
  className,
  label,
  annotate,
}: {
  category: ProductCategory;
  product?: Product | undefined;
  variant?: ArtworkVariant;
  /** Selected thickness for pavés ("6 cm" / "8 cm"). */
  thickness?: string | undefined;
  className?: string;
  label?: string;
  /** Show dimension annotations (defaults to true for full / hero variants). */
  annotate?: boolean;
}) {
  const uid = safeId(useId());
  const subject = product ?? defaultProduct(category);
  const showDims = (annotate ?? variant !== "compact") && Boolean(subject);
  const ariaLabel = label ?? (subject ? subject.name : artworkLabels[category]);

  if (subject?.imagePath) {
    return (
      <img
        className={`artwork-photo artwork-${variant} ${className ?? ""}`}
        src={subject.imagePath}
        alt={ariaLabel}
        loading="lazy"
        decoding="async"
      />
    );
  }

  const geo = geometryFor(category, subject, thickness);
  if (!showDims) geo.dims = [];

  // Fit object + annotation offsets into the frame.
  const fitPoints: P3[] = [...geo.faces.flatMap((f) => f.pts), ...geo.footprint];
  for (const d of geo.dims) {
    for (const p of [d.a, d.b])
      fitPoints.push([p[0] + d.off[0] * 1.7, p[1] + d.off[1] * 1.7, p[2] + d.off[2] * 1.7]);
  }
  const pad = variant === "compact" ? 34 : 26;
  const frame: Frame = fit(fitPoints, {
    x: pad,
    y: pad,
    w: VIEW.w - pad * 2,
    h: VIEW.h - pad * 2 - 10,
  });
  const grain = variant !== "compact";

  return (
    <svg
      className={`artwork artwork-${variant} ${className ?? ""}`}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      role="img"
      aria-label={ariaLabel}
      xmlns="http://www.w3.org/2000/svg"
    >
      <ArtDefs id={uid} grain={grain} />
      {geo.clips.map((pts, i) => (
        <clipPath key={i} id={`${uid}-clip-${i}`}>
          <path d={path(pts, frame)} />
        </clipPath>
      ))}

      {/* Soft contact shadow */}
      <path
        d={path(
          geo.footprint.map(([x, y, z]) => [x + 2, y, z + 4] as P3),
          frame,
        )}
        fill="#1C2127"
        opacity={0.26}
        filter={`url(#${uid}-blur)`}
        transform="translate(0 6)"
      />

      <g className="artwork-object">
        {geo.faces.map((face, i) => {
          const d = path(face.pts, frame);
          const clip = face.clip !== undefined ? `url(#${uid}-clip-${face.clip})` : undefined;
          const isPaverTop = face.tone === "paver-top" || face.tone === "paver-top-alt";
          return (
            <g key={i} clipPath={clip}>
              <path
                d={d}
                fill={TONE_FILL[face.tone](uid)}
                className={geo.joints && isPaverTop ? "artwork-joint" : "artwork-face"}
              />
              {grain && !face.tone.startsWith("hole") && <path d={d} fill={`url(#${uid}-grain)`} />}
            </g>
          );
        })}
      </g>

      {showDims && (
        <g className="artwork-dims" aria-hidden="true">
          {geo.dims.map((dim, i) => (
            <Dimension key={`${dim.label}-${i}`} dim={dim} frame={frame} index={i} animate />
          ))}
        </g>
      )}
    </svg>
  );
}

function Dimension({
  dim,
  frame,
  index,
  animate,
}: {
  dim: Dim;
  frame: Frame;
  index: number;
  animate: boolean;
}) {
  const add = (p: P3, k: number): P3 => [
    p[0] + dim.off[0] * k,
    p[1] + dim.off[1] * k,
    p[2] + dim.off[2] * k,
  ];
  const A = toScreen(add(dim.a, 1), frame);
  const B = toScreen(add(dim.b, 1), frame);
  const a0 = toScreen(add(dim.a, 0.18), frame);
  const b0 = toScreen(add(dim.b, 0.18), frame);
  const a1 = toScreen(add(dim.a, 1.18), frame);
  const b1 = toScreen(add(dim.b, 1.18), frame);
  // Screen direction of the offset, to place the label outside the line.
  const [ox, oy] = iso(dim.off);
  const len = Math.hypot(ox, oy) || 1;
  const nx = ox / len;
  const ny = oy / len;
  const mx = (A[0] + B[0]) / 2 + nx * 15;
  const my = (A[1] + B[1]) / 2 + ny * 15;
  // Ticks: short slashes across the line ends.
  const tx = (B[0] - A[0]) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1);
  const ty = (B[1] - A[1]) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1);
  const tick = (p: readonly [number, number]) =>
    `M${p[0] - (tx + nx) * 4} ${p[1] - (ty + ny) * 4}L${p[0] + (tx + nx) * 4} ${p[1] + (ty + ny) * 4}`;
  const f = (n: number) => Math.round(n * 10) / 10;
  const lineD = `M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}`;
  const extD = `M${f(a0[0])} ${f(a0[1])}L${f(a1[0])} ${f(a1[1])}M${f(b0[0])} ${f(b0[1])}L${f(b1[0])} ${f(b1[1])}`;
  const delay = 0.3 + index * 0.18;
  const draw = animate
    ? {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true, amount: 0.4 },
        transition: { duration: 0.7, delay, ease: [0.65, 0, 0.35, 1] as const },
      }
    : {};
  const fade = animate
    ? {
        initial: { opacity: 0 },
        whileInView: { opacity: 1 },
        viewport: { once: true, amount: 0.4 },
        transition: { duration: 0.4, delay: delay + 0.45 },
      }
    : {};
  const textWidth = dim.label.length * 6.6 + 10;
  return (
    <g>
      <motion.path d={extD} className="artwork-extension" {...draw} />
      <motion.path d={lineD} className="artwork-dimension" {...draw} />
      <motion.g {...fade}>
        <path d={`${tick(A)}${tick(B)}`} className="artwork-tick" />
        <rect
          x={f(mx - textWidth / 2)}
          y={f(my - 9)}
          width={f(textWidth)}
          height={18}
          rx={3}
          className="artwork-label-bg"
        />
        <text
          x={f(mx)}
          y={f(my)}
          className="artwork-label"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {dim.label}
        </text>
      </motion.g>
    </g>
  );
}
