import * as THREE from "three";

/**
 * Procedural concrete surface, generated once on a canvas (no image download):
 * - colour map: warm light grey, low-frequency colour variation, fine grain, dark pores and
 *   aggregate speckles (matches the agglos / présentoir photos);
 * - normal map derived from the same height field, so pores read as real depressions;
 * - roughness map (G channel): pores rougher, aggregate slightly smoother.
 * The texture tiles seamlessly and covers 2 scene units (20 cm).
 */

export type ConcreteMaps = {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
};

const SIZE = 512;
/** Scene units covered by one texture tile (1 unit = 10 cm). */
export const CONCRETE_TILE = 2;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Periodic value noise on a cells × cells lattice, sampled on SIZE × SIZE. */
function periodicNoise(cells: number, rand: () => number) {
  const lattice = new Float32Array(cells * cells).map(() => rand());
  const out = new Float32Array(SIZE * SIZE);
  const step = SIZE / cells;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < SIZE; y++) {
    const gy = y / step;
    const y0 = Math.floor(gy) % cells;
    const y1 = (y0 + 1) % cells;
    const ty = smooth(gy - Math.floor(gy));
    for (let x = 0; x < SIZE; x++) {
      const gx = x / step;
      const x0 = Math.floor(gx) % cells;
      const x1 = (x0 + 1) % cells;
      const tx = smooth(gx - Math.floor(gx));
      const a = lattice[y0 * cells + x0]!;
      const b = lattice[y0 * cells + x1]!;
      const c = lattice[y1 * cells + x0]!;
      const d = lattice[y1 * cells + x1]!;
      out[y * SIZE + x] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
    }
  }
  return out;
}

let cached: ConcreteMaps | null = null;

export function getConcreteMaps(): ConcreteMaps {
  if (cached) return cached;
  const rand = mulberry32(2014);
  const n8 = periodicNoise(8, rand);
  const n32 = periodicNoise(32, rand);
  const n96 = periodicNoise(96, rand);

  const height = new Float32Array(SIZE * SIZE);
  const tone = new Float32Array(SIZE * SIZE); // colour multiplier
  const rough = new Float32Array(SIZE * SIZE);
  const pore = new Float32Array(SIZE * SIZE); // 0..1 pore darkness

  for (let i = 0; i < SIZE * SIZE; i++) {
    const grain = rand();
    height[i] = 0.5 + 0.12 * (n32[i]! - 0.5) + 0.1 * (n96[i]! - 0.5) + 0.08 * (grain - 0.5);
    tone[i] = 1 + 0.07 * (n8[i]! - 0.5) + 0.05 * (n32[i]! - 0.5) + 0.07 * (grain - 0.5);
    rough[i] = 0.9 + 0.06 * (n96[i]! - 0.5);
  }

  // Splat a soft disc with wrap-around, calling fn(index, weight).
  const splat = (cx: number, cy: number, r: number, fn: (i: number, w: number) => void) => {
    const R = Math.ceil(r + 1);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.8) continue;
        const w = Math.min(1, r + 0.8 - d);
        const x = (((Math.round(cx) + dx) % SIZE) + SIZE) % SIZE;
        const y = (((Math.round(cy) + dy) % SIZE) + SIZE) % SIZE;
        fn(y * SIZE + x, w);
      }
    }
  };

  // Aggregate: light and darker stones, slightly raised.
  for (let k = 0; k < 1500; k++) {
    const r = 0.8 + rand() ** 2 * 3.2;
    const lift = 0.05 + rand() * 0.06;
    const shade = rand() < 0.65 ? 1.08 + rand() * 0.06 : 0.84 + rand() * 0.06;
    splat(rand() * SIZE, rand() * SIZE, r, (i, w) => {
      height[i] = height[i]! + lift * w;
      tone[i] = tone[i]! * (1 + (shade - 1) * w);
      rough[i] = rough[i]! - 0.06 * w;
    });
  }

  // Pores: small dark depressions, a few larger voids.
  for (let k = 0; k < 2600; k++) {
    const big = rand() < 0.06;
    const r = big ? 2.4 + rand() * 3.4 : 0.6 + rand() ** 2 * 2;
    const depth = big ? 0.5 + rand() * 0.3 : 0.25 + rand() * 0.35;
    splat(rand() * SIZE, rand() * SIZE, r, (i, w) => {
      height[i] = height[i]! - depth * w;
      pore[i] = Math.max(pore[i]!, depth * w * (big ? 1 : 0.85));
      rough[i] = Math.min(1, rough[i]! + 0.08 * w);
    });
  }

  const makeCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext("2d")!;
    return { canvas, ctx, image: ctx.createImageData(SIZE, SIZE) };
  };

  // Colour: #B9BBB6 base, warm grey.
  const color = makeCanvas();
  const base = [185, 187, 182];
  const dark = [112, 114, 110];
  for (let i = 0; i < SIZE * SIZE; i++) {
    const t = tone[i]!;
    const p = Math.min(1, pore[i]! * 1.1);
    for (let c = 0; c < 3; c++) {
      const v = base[c]! * t * (1 - p) + dark[c]! * p;
      color.image.data[i * 4 + c] = Math.max(0, Math.min(255, v));
    }
    color.image.data[i * 4 + 3] = 255;
  }
  color.ctx.putImageData(color.image, 0, 0);

  // Normal map from the height field (Sobel, wrapped).
  const normal = makeCanvas();
  const at = (x: number, y: number) => height[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)]!;
  const strength = 1.9;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dx =
        at(x + 1, y - 1) +
        2 * at(x + 1, y) +
        at(x + 1, y + 1) -
        (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const dy =
        at(x - 1, y + 1) +
        2 * at(x, y + 1) +
        at(x + 1, y + 1) -
        (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      let nx = -dx * strength;
      let ny = dy * strength;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (y * SIZE + x) * 4;
      normal.image.data[i] = (nx * 0.5 + 0.5) * 255;
      normal.image.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      normal.image.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      normal.image.data[i + 3] = 255;
    }
  }
  normal.ctx.putImageData(normal.image, 0, 0);

  const roughness = makeCanvas();
  for (let i = 0; i < SIZE * SIZE; i++) {
    const v = Math.max(0, Math.min(1, rough[i]!)) * 255;
    roughness.image.data[i * 4] = v;
    roughness.image.data[i * 4 + 1] = v;
    roughness.image.data[i * 4 + 2] = v;
    roughness.image.data[i * 4 + 3] = 255;
  }
  roughness.ctx.putImageData(roughness.image, 0, 0);

  const toTexture = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1 / CONCRETE_TILE, 1 / CONCRETE_TILE);
    texture.anisotropy = 4;
    texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.needsUpdate = true;
    return texture;
  };

  cached = {
    map: toTexture(color.canvas, true),
    normalMap: toTexture(normal.canvas, false),
    roughnessMap: toTexture(roughness.canvas, false),
  };
  return cached;
}

/**
 * Concrete material. `seeded` materials read a per-instance `aSeed` attribute to offset the
 * texture, so instanced blocks never look cloned.
 */
export function createConcreteMaterial({
  tint = "#ffffff",
  roughness = 0.92,
  seeded = false,
  normalScale = 0.85,
}: {
  tint?: THREE.ColorRepresentation;
  roughness?: number;
  seeded?: boolean;
  normalScale?: number;
} = {}) {
  const maps = getConcreteMaps();
  const material = new THREE.MeshStandardMaterial({
    color: tint,
    map: maps.map,
    normalMap: maps.normalMap,
    roughnessMap: maps.roughnessMap,
    roughness,
    metalness: 0,
    vertexColors: true,
  });
  material.normalScale.set(normalScale, normalScale);
  if (seeded) {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec2 aSeed;")
        .replace(
          "#include <uv_vertex>",
          [
            "#include <uv_vertex>",
            "#ifdef USE_MAP",
            "  vMapUv += aSeed;",
            "#endif",
            "#ifdef USE_NORMALMAP",
            "  vNormalMapUv += aSeed;",
            "#endif",
            "#ifdef USE_ROUGHNESSMAP",
            "  vRoughnessMapUv += aSeed;",
            "#endif",
          ].join("\n"),
        );
    };
    material.customProgramCacheKey = () => "concrete-seeded";
  }
  return material;
}
