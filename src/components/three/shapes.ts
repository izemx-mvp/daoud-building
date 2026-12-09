import * as THREE from "three";

import type { Product, ProductCategory } from "@/data/products";

/**
 * Concrete product geometries in real proportions (1 unit = 10 cm), built from THREE.Shape
 * with holes + ExtrudeGeometry. Every geometry gets:
 * - a 2–3 mm bevel so edges catch the light,
 * - a tiny deterministic jitter (slightly rough, hand-made edges),
 * - baked vertex "ambient occlusion": darker deep inside the cells / alveoli.
 * Origins sit at the base centre of the object (y = 0 is the ground).
 */

export type ObjectSpec =
  | { kind: "agglo"; length: number; depth: number; height: number; rows: 1 | 2; cells: number }
  | { kind: "hourdis"; width: number; height: number; length: number; wall: number }
  | { kind: "bordure"; width: number; height: number; length: number; profile: "T2" | "T3" }
  | { kind: "pave"; shape: "uni" | "holanda" | "behaton"; thickness: number };

export type Placed = {
  spec: ObjectSpec;
  position: [number, number, number];
  rotation?: [number, number, number];
  /** Colour multiplier; pavés can be tinted (red / grey) like the real range. */
  tint?: string;
};

const BEVEL = 0.025;

function roundedRect(path: THREE.Path, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  path.moveTo(x + rr, y);
  path.lineTo(x + w - rr, y);
  path.quadraticCurveTo(x + w, y, x + w, y + rr);
  path.lineTo(x + w, y + h - rr);
  path.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  path.lineTo(x + rr, y + h);
  path.quadraticCurveTo(x, y + h, x, y + h - rr);
  path.lineTo(x, y + rr);
  path.quadraticCurveTo(x, y, x + rr, y);
  return path;
}

function polygon(points: [number, number][]) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  return shape;
}

function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Jitter, normals and vertex AO. `ao(x, y, z)` returns a 0..1 light factor. */
function finish(
  geometry: THREE.BufferGeometry,
  ao: (x: number, y: number, z: number) => number,
  roughness = 0.007,
) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const qx = Math.round(x * 400) / 400;
    const qy = Math.round(y * 400) / 400;
    const qz = Math.round(z * 400) / 400;
    const jx = (hash3(qx, qy, qz) - 0.5) * 2 * roughness;
    const jy = (hash3(qy, qz, qx) - 0.5) * 2 * roughness;
    const jz = (hash3(qz, qx, qy) - 0.5) * 2 * roughness;
    pos.setXYZ(i, x + jx, y + jy, z + jz);
    const f = ao(x, y, z);
    colors[i * 3] = f;
    colors[i * 3 + 1] = f;
    colors[i * 3 + 2] = f;
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** Extrude a footprint shape (x, y = depth) upwards to `height`, base at y = 0. */
function extrudeUp(shape: THREE.Shape, height: number, steps: number, bevel = BEVEL) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height - 2 * bevel,
    steps,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 3,
  });
  geometry.translate(0, 0, bevel);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Extrude a profile (x = width, y = height) along z, centred on z. */
function extrudeAlong(shape: THREE.Shape, length: number, steps: number, bevel = BEVEL) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: length - 2 * bevel,
    steps,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geometry.translate(0, 0, -(length - 2 * bevel) / 2);
  return geometry;
}

function aggloGeometry(spec: Extract<ObjectSpec, { kind: "agglo" }>) {
  const { length: L, depth: D, height: H, rows, cells } = spec;
  const shell = Math.min(0.32, D * 0.16);
  const web = Math.min(0.26, D * 0.13);
  const outer = new THREE.Shape();
  roundedRect(outer, -L / 2, -D / 2, L, D, 0.05);
  const innerL = L - 2 * shell - (cells - 1) * web;
  const innerD = D - 2 * shell - (rows - 1) * web;
  const cw = innerL / cells;
  const cd = innerD / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cells; c++) {
      const hole = new THREE.Path();
      roundedRect(
        hole,
        -L / 2 + shell + c * (cw + web),
        -D / 2 + shell + r * (cd + web),
        cw,
        cd,
        Math.min(0.12, cd * 0.2),
      );
      outer.holes.push(hole);
    }
  }
  const geometry = extrudeUp(outer, H, 4);
  const lim = (v: number) => v - shell * 0.55;
  return finish(geometry, (x, y, z) => {
    const inside = Math.abs(x) < lim(L / 2) && Math.abs(z) < lim(D / 2);
    if (!inside) return y < 0.04 ? 0.82 : 1;
    const t = Math.min(y, H - y) / (H / 2);
    return 1 - 0.62 * Math.pow(Math.max(0, t), 0.75);
  });
}

function hourdisGeometry(spec: Extract<ObjectSpec, { kind: "hourdis" }>) {
  const { width: W, height: H, length: L, wall } = spec;
  const lip = 0.15;
  const lipH = 0.3;
  const outer = polygon([
    [-W / 2, 0],
    [W / 2, 0],
    [W / 2, lipH],
    [W / 2 - lip, lipH + 0.07],
    [W / 2 - lip, H - 0.04],
    [W / 2 - lip - 0.04, H],
    [-W / 2 + lip + 0.04, H],
    [-W / 2 + lip, H - 0.04],
    [-W / 2 + lip, lipH + 0.07],
    [-W / 2, lipH],
  ]);
  const w = Math.max(wall, 0.15);
  const bodyW = W - 2 * lip;
  const n = 3;
  const holeW = (bodyW - 2 * w - (n - 1) * w) / n;
  const holeH = H - 2 * w;
  for (let i = 0; i < n; i++) {
    const hole = new THREE.Path();
    roundedRect(hole, -bodyW / 2 + w + i * (holeW + w), w, holeW, holeH, 0.07);
    outer.holes.push(hole);
  }
  const geometry = extrudeAlong(outer, L, 6);
  return finish(geometry, (x, y, z) => {
    const inside = Math.abs(x) < bodyW / 2 - w * 0.6 && y > w * 0.6 && y < H - w * 0.6;
    if (!inside) return y < 0.04 ? 0.82 : 1;
    const t = Math.min(z + L / 2, L / 2 - z) / (L / 2);
    return 1 - 0.7 * Math.pow(Math.max(0, t), 0.55);
  });
}

function bordureGeometry(spec: Extract<ObjectSpec, { kind: "bordure" }>) {
  const { width: W, height: H, length: L, profile } = spec;
  const shape =
    profile === "T3"
      ? polygon([
          [-W / 2, 0],
          [W / 2, 0],
          [W / 2, H],
          [-W / 2 + 0.55, H],
          [-W / 2, H - 0.9],
        ])
      : (() => {
          const s = new THREE.Shape();
          const r = 0.22;
          s.moveTo(-W / 2, 0);
          s.lineTo(W / 2, 0);
          s.lineTo(W / 2, H);
          s.lineTo(-W / 2 + r, H);
          s.quadraticCurveTo(-W / 2, H, -W / 2, H - r);
          s.closePath();
          return s;
        })();
  const geometry = extrudeAlong(shape, L, 1, 0.03);
  return finish(geometry, (_x, y) => (y < 0.04 ? 0.82 : 1), 0.009);
}

function paveShape(shape: "uni" | "holanda" | "behaton") {
  if (shape === "uni")
    return roundedRect(new THREE.Shape(), -1.2, -0.6, 2.4, 1.2, 0.05) as THREE.Shape;
  if (shape === "holanda")
    return roundedRect(new THREE.Shape(), -0.95, -0.45, 1.9, 0.9, 0.05) as THREE.Shape;
  // Behaton: double-T (I) footprint, 19 × 16 cm.
  return polygon([
    [-0.95, -0.8],
    [-0.42, -0.8],
    [-0.32, -0.5],
    [0.32, -0.5],
    [0.42, -0.8],
    [0.95, -0.8],
    [0.95, 0.8],
    [0.42, 0.8],
    [0.32, 0.5],
    [-0.32, 0.5],
    [-0.42, 0.8],
    [-0.95, 0.8],
  ]);
}

function paveGeometry(spec: Extract<ObjectSpec, { kind: "pave" }>) {
  const geometry = extrudeUp(paveShape(spec.shape), spec.thickness, 1, 0.045);
  return finish(geometry, (_x, y) => (y < 0.04 ? 0.8 : 1), 0.006);
}

const cache = new Map<string, THREE.BufferGeometry>();

export function geometryFor(spec: ObjectSpec) {
  const key = JSON.stringify(spec);
  let geometry = cache.get(key);
  if (!geometry) {
    geometry =
      spec.kind === "agglo"
        ? aggloGeometry(spec)
        : spec.kind === "hourdis"
          ? hourdisGeometry(spec)
          : spec.kind === "bordure"
            ? bordureGeometry(spec)
            : paveGeometry(spec);
    cache.set(key, geometry);
  }
  return geometry;
}

export const AGGLO_20: Extract<ObjectSpec, { kind: "agglo" }> = {
  kind: "agglo",
  length: 5,
  depth: 2,
  height: 2,
  rows: 2,
  cells: 3,
};

export const HALF_AGGLO_20: Extract<ObjectSpec, { kind: "agglo" }> = {
  kind: "agglo",
  length: 2.47,
  depth: 2,
  height: 2,
  rows: 2,
  cells: 1,
};

export const HOURDIS_16: Extract<ObjectSpec, { kind: "hourdis" }> = {
  kind: "hourdis",
  width: 2,
  height: 1.6,
  length: 5.3,
  wall: 0.17,
};

const firstNumber = (text: string | undefined) => {
  const match = text?.match(/(\d+(?:[.,]\d+)?)/);
  return match ? Number(match[1]!.replace(",", ".")) : undefined;
};

const PAVE_RED = "#c98a7c";

/**
 * The object(s) shown for a range or a given reference. Proportions come from the product
 * data when available (agglo thickness, hourdis height, bordure height, pavé thickness).
 */
export function compositionFor(
  category: ProductCategory,
  product?: Pick<Product, "slug" | "dimensions" | "height"> | null,
  thickness: 6 | 8 = 8,
): Placed[] {
  if (category === "agglos") {
    const depth = (firstNumber(product?.dimensions) ?? 20) / 10;
    return [
      {
        spec: { kind: "agglo", length: 5, height: 2, depth, rows: depth >= 1.8 ? 2 : 1, cells: 3 },
        position: [0, 0, 0],
      },
    ];
  }
  if (category === "hourdis") {
    const height = (firstNumber(product?.dimensions) ?? 16) / 10;
    return [{ spec: { ...HOURDIS_16, height }, position: [0, 0, 0] }];
  }
  if (category === "bordures") {
    const t3 = Boolean(product?.slug.includes("t3"));
    const height = (firstNumber(product?.height) ?? (t3 ? 28 : 25)) / 10;
    return [
      {
        spec: { kind: "bordure", width: 1.5, height, length: 10, profile: t3 ? "T3" : "T2" },
        position: [0, 0, 0],
      },
    ];
  }
  const shape = product?.slug.includes("uni")
    ? "uni"
    : product?.slug.includes("holanda")
      ? "holanda"
      : "behaton";
  const t = thickness / 10;
  const spec: ObjectSpec = { kind: "pave", shape, thickness: t };
  const step = shape === "uni" ? [2.5, 1.32] : shape === "holanda" ? [2, 1.02] : [1.92, 1.66];
  return [
    { spec, position: [-step[0]! / 2, 0, -step[1]! / 2] },
    { spec, position: [step[0]! / 2, 0, -step[1]! / 2], tint: PAVE_RED },
    { spec, position: [0, 0, step[1]! / 2] },
    { spec, position: [0.2, t + 0.01, 0.1], rotation: [0, 0.5, 0], tint: PAVE_RED },
  ];
}
