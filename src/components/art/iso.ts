/**
 * Tiny isometric toolkit used by every illustration of the site.
 * World axes: x → lower-right, z → lower-left, y → up. The viewer looks from (+x, +y, +z),
 * so the visible faces of a box are its top (+y), its "front" (+z) and its "side" (+x).
 */
export type P3 = readonly [number, number, number];
export type P2 = readonly [number, number];
export type Frame = { s: number; ox: number; oy: number };

const COS30 = Math.cos(Math.PI / 6);

export function iso([x, y, z]: P3): P2 {
  return [(x - z) * COS30, (x + z) * 0.5 - y];
}

export function toScreen(p: P3, f: Frame): P2 {
  const [x, y] = iso(p);
  return [f.ox + x * f.s, f.oy + y * f.s];
}

const r = (n: number) => Math.round(n * 100) / 100;

export function path(points: readonly P3[], f: Frame, close = true): string {
  return (
    points
      .map((p, i) => {
        const [x, y] = toScreen(p, f);
        return `${i === 0 ? "M" : "L"}${r(x)} ${r(y)}`;
      })
      .join("") + (close ? "Z" : "")
  );
}

/** Fit a set of 3D points into a screen rectangle, keeping proportions and centring. */
export function fit(
  points: readonly P3[],
  box: { x: number; y: number; w: number; h: number },
  maxScale = Infinity,
): Frame {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    const [x, y] = iso(p);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const s = Math.min(box.w / (maxX - minX || 1), box.h / (maxY - minY || 1), maxScale);
  const ox = box.x + (box.w - (maxX - minX) * s) / 2 - minX * s;
  const oy = box.y + (box.h - (maxY - minY) * s) / 2 - minY * s;
  return { s, ox, oy };
}

export type BoxFaces = { top: P3[]; front: P3[]; side: P3[] };

/** Visible faces of an axis-aligned box starting at (x, y, z) with size (l along x, h along y, w along z). */
export function box(x: number, y: number, z: number, l: number, h: number, w: number): BoxFaces {
  return {
    top: [
      [x, y + h, z],
      [x + l, y + h, z],
      [x + l, y + h, z + w],
      [x, y + h, z + w],
    ],
    front: [
      [x, y, z + w],
      [x + l, y, z + w],
      [x + l, y + h, z + w],
      [x, y + h, z + w],
    ],
    side: [
      [x + l, y, z],
      [x + l, y, z + w],
      [x + l, y + h, z + w],
      [x + l, y + h, z],
    ],
  };
}

export function boxCorners(x: number, y: number, z: number, l: number, h: number, w: number): P3[] {
  const out: P3[] = [];
  for (const dx of [0, l])
    for (const dy of [0, h]) for (const dz of [0, w]) out.push([x + dx, y + dy, z + dz]);
  return out;
}

/** Make an id safe to use inside url(#…) references. */
export function safeId(id: string) {
  return `a${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
