import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";

import { createConcreteMaterial } from "@/components/three/concrete";
import {
  AGGLO_20,
  HALF_AGGLO_20,
  HOURDIS_16,
  compositionFor,
  geometryFor,
  type Placed,
} from "@/components/three/shapes";
import type { Product, ProductCategory } from "@/data/products";

/*
 * All WebGL scenes of the site live in this module: it is loaded lazily, client-only, as one
 * shared chunk (see ./lazy.tsx). Scale: 1 unit = 10 cm.
 */

const BRAND_BLUE = "#0B6BB5";
const BRAND_RED = "#E2232A";
const STRAP_GREEN = "#14a07f";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/* -------------------------------------------------------------------------- */
/* Studio light: warm key with soft shadows, cool fill, blue rim, light-formed */
/* environment (built in-scene, no HDR download).                              */
/* -------------------------------------------------------------------------- */

function Studio({ shadows, span = 16 }: { shadows: boolean; span?: number }) {
  return (
    <>
      <hemisphereLight args={["#f4f1ea", "#4a5361", 0.28]} />
      <directionalLight
        position={[-span * 0.55, span * 1.35, span * 1.1]}
        intensity={3.1}
        color="#fff0dc"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={5}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={1}
        shadow-camera-far={span * 6}
      />
      <directionalLight
        position={[span, span * 0.35, -span * 0.2]}
        intensity={0.32}
        color="#d6e4ff"
      />
      <directionalLight
        position={[span * 0.4, span * 0.6, -span * 1.2]}
        intensity={0.9}
        color={BRAND_BLUE}
      />
      <Environment resolution={128} frames={1} environmentIntensity={0.42}>
        <Lightformer
          intensity={1.8}
          position={[0, 12, 0]}
          rotation-x={Math.PI / 2}
          scale={[24, 24, 1]}
        />
        <Lightformer
          intensity={1}
          color="#fff2e2"
          position={[-12, 4, 8]}
          rotation-y={Math.PI / 2}
          scale={[14, 5, 1]}
        />
        <Lightformer
          intensity={0.6}
          color="#dbe7ff"
          position={[12, 3, -2]}
          rotation-y={-Math.PI / 2}
          scale={[14, 5, 1]}
        />
        <Lightformer
          intensity={0.8}
          color={BRAND_BLUE}
          form="ring"
          position={[4, 6, -14]}
          scale={7}
        />
      </Environment>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Instanced concrete blocks                                                   */
/* -------------------------------------------------------------------------- */

type BlockItem = {
  /** Resting transform. */
  x: number;
  y: number;
  z: number;
  course: number;
  /** Drop start time (s). */
  start: number;
  /** Initial tilt during the drop. */
  rx: number;
  rz: number;
  ry: number;
  half: boolean;
  variant: 0 | 1;
};

type BlockState = (item: BlockItem, out: THREE.Object3D) => void;

/** One InstancedMesh per geometry × material variant (≈ 4 draw calls for a whole wall). */
function BlockBatch({
  items,
  geometry,
  material,
  stateRef,
  dirtyRef,
}: {
  items: BlockItem[];
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  stateRef: MutableRefObject<BlockState>;
  dirtyRef: MutableRefObject<boolean>;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = geometry.clone();
    const seeds = new Float32Array(Math.max(1, items.length) * 2);
    items.forEach((item, i) => {
      seeds[i * 2] = ((Math.sin(item.x * 12.9 + item.y * 78.2 + item.z * 3.1) * 43758.5) % 1) * 3;
      seeds[i * 2 + 1] =
        ((Math.sin(item.x * 4.7 + item.y * 9.3 + item.z * 51.7) * 12345.6) % 1) * 3;
    });
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 2));
    return g;
  }, [geometry, items]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const color = new THREE.Color();
    items.forEach((item, i) => {
      const k = Math.sin(item.x * 91.7 + item.y * 17.3 + item.z * 33.1) * 0.5 + 0.5;
      color.setRGB(0.95 + k * 0.08, 0.95 + k * 0.075, 0.94 + k * 0.07);
      mesh.setColorAt(i, color);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh || !dirtyRef.current) return;
    items.forEach((item, i) => {
      stateRef.current(item, dummy);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={ref}
      args={[geo, material, items.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  );
}

function useConcreteMaterials() {
  const materials = useMemo(
    () =>
      [
        createConcreteMaterial({ seeded: true, roughness: 0.93 }),
        createConcreteMaterial({ seeded: true, roughness: 0.86, tint: "#f6f5f1" }),
      ] as const,
    [],
  );
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  return materials;
}

/* -------------------------------------------------------------------------- */
/* Pallet and strapping                                                        */
/* -------------------------------------------------------------------------- */

type Box = { p: [number, number, number]; s: [number, number, number]; c?: string | undefined };

function BoxBatch({
  boxes,
  material,
  update,
  castShadow = true,
}: {
  boxes: Box[];
  material: THREE.Material;
  update?: (i: number, box: Box, out: THREE.Object3D) => boolean;
  castShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const color = new THREE.Color();
    boxes.forEach((box, i) => {
      dummy.position.set(...box.p);
      dummy.scale.set(...box.s);
      dummy.rotation.set(0, 0, 0);
      update?.(i, box, dummy);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(box.c ?? "#ffffff"));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [boxes, dummy, update]);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh || !update) return;
    let changed = false;
    boxes.forEach((box, i) => {
      dummy.position.set(...box.p);
      dummy.scale.set(...box.s);
      dummy.rotation.set(0, 0, 0);
      if (update(i, box, dummy)) {
        changed = true;
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
    });
    if (changed) mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, boxes.length]}
      castShadow={castShadow}
      receiveShadow
      frustumCulled={false}
    />
  );
}

function palletBoxes(length: number, depth: number): Box[] {
  const woods = ["#b88f62", "#a98257", "#c29a6b", "#b08659"] as const;
  const boxes: Box[] = [];
  const xs = [-length / 2 + 0.5, 0, length / 2 - 0.5];
  // Bottom boards, blocks, top deck.
  [-depth / 2 + 0.5, 0, depth / 2 - 0.5].forEach((z, i) =>
    boxes.push({ p: [0, 0.11, z], s: [length, 0.22, 0.95], c: woods[i % 4] }),
  );
  xs.forEach((x, i) =>
    [-depth / 2 + 0.5, 0, depth / 2 - 0.5].forEach((z, j) =>
      boxes.push({ p: [x, 0.57, z], s: [0.95, 0.7, 0.95], c: woods[(i + j + 1) % 4] }),
    ),
  );
  const boards = 5;
  for (let i = 0; i < boards; i++) {
    const z = -depth / 2 + 0.45 + (i * (depth - 0.9)) / (boards - 1);
    boxes.push({ p: [0, 1.03, z], s: [length, 0.22, 0.88], c: woods[(i + 2) % 4] });
  }
  return boxes;
}

/** A tube along a tilted ellipse, drawn progressively with drawRange. */
function OrbitArc({
  rx,
  rz,
  radius,
  color,
  arc,
  rotation,
  y,
  progressRef,
}: {
  rx: number;
  rz: number;
  radius: number;
  color: string;
  arc: [number, number];
  rotation: [number, number, number];
  y: number;
  progressRef: MutableRefObject<number>;
}) {
  const geometry = useMemo(() => {
    class Ellipse extends THREE.Curve<THREE.Vector3> {
      constructor() {
        super();
      }
      override getPoint(t: number, target = new THREE.Vector3()) {
        const a = (arc[0] + (arc[1] - arc[0]) * t) * Math.PI * 2;
        return target.set(Math.cos(a) * rx, 0, Math.sin(a) * rz);
      }
    }
    return new THREE.TubeGeometry(new Ellipse(), 160, radius, 10, false);
  }, [rx, rz, radius, arc]);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.15 }),
    [color],
  );
  const ref = useRef<THREE.Mesh>(null);
  const total = geometry.index ? geometry.index.count : 0;
  useFrame(() => {
    const p = progressRef.current;
    const count = Math.floor((total / 6) * p) * 6;
    geometry.setDrawRange(0, count);
    if (ref.current) ref.current.visible = count > 0;
  });
  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={material}
      rotation={rotation}
      position={[0, y, 0]}
      castShadow
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Hero: blocks drop onto a pallet, running bond, strap, orbit ring            */
/* -------------------------------------------------------------------------- */

export type HeroSceneProps = {
  reduced: boolean;
  lite: boolean;
  active: boolean;
  /** Element whose scroll-out drives the camera dolly (the hero section). */
  scrollTarget?: HTMLElement | null;
  onReady?: () => void;
};

const JOINT = 0.06;
const PALLET_TOP = 1.14;
const STAGGER = 0.085;
const DROP = 0.62;

function buildWall(lite: boolean) {
  const courses = lite ? 3 : 4;
  const rows = lite ? 1 : 2;
  const L = AGGLO_20.length;
  const D = AGGLO_20.depth;
  const H = AGGLO_20.height;
  const half = HALF_AGGLO_20.length;
  const items: BlockItem[] = [];
  let n = 0;
  const rand = (k: number) => {
    const s = Math.sin(k * 91.37) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let c = 0; c < courses; c++) {
    const y = PALLET_TOP + c * (H + 0.03);
    for (let r = 0; r < rows; r++) {
      const z = rows === 1 ? 0 : (r - 0.5) * (D + JOINT);
      const xs =
        c % 2 === 0
          ? [-(L + JOINT), 0, L + JOINT].map((x) => ({ x, half: false }))
          : [
              { x: -(L + JOINT) - L / 2 + half / 2 - JOINT / 2 + 0.0, half: true },
              { x: -(L + JOINT) / 2, half: false },
              { x: (L + JOINT) / 2, half: false },
              { x: L + JOINT + L / 2 - half / 2 + JOINT / 2, half: true },
            ];
      for (const { x, half: isHalf } of xs) {
        items.push({
          x,
          y,
          z,
          course: c,
          start: 0.25 + n * STAGGER,
          rx: (rand(n) - 0.5) * 0.22,
          rz: (rand(n + 7) - 0.5) * 0.3,
          ry: (rand(n + 13) - 0.5) * 0.25,
          half: isHalf,
          variant: rand(n + 21) > 0.5 ? 1 : 0,
        });
        n++;
      }
    }
  }
  const height = PALLET_TOP + courses * (H + 0.03);
  const end = 0.25 + (n - 1) * STAGGER + DROP;
  return { items, courses, rows, height, depth: rows * D + (rows - 1) * JOINT, end };
}

function HeroWall({ reduced, lite, scrollTarget }: Omit<HeroSceneProps, "active" | "onReady">) {
  const materials = useConcreteMaterials();
  const wall = useMemo(() => buildWall(lite), [lite]);
  const full = geometryFor(AGGLO_20);
  const halfGeo = geometryFor(HALF_AGGLO_20);
  const hourdis = geometryFor(HOURDIS_16);
  const behaton = geometryFor({ kind: "pave", shape: "behaton", thickness: 0.8 });
  const propMaterial = useMemo(() => createConcreteMaterial({ roughness: 0.9 }), []);
  const redMaterial = useMemo(
    () => createConcreteMaterial({ roughness: 0.88, tint: "#c98a7c" }),
    [],
  );
  const wood = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.85, color: "#ffffff" }),
    [],
  );
  const strapMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: STRAP_GREEN, roughness: 0.42, metalness: 0.05 }),
    [],
  );

  const time = useRef(reduced ? 1e6 : -1);
  const dirty = useRef(true);
  const scroll = useRef(0);
  const ringProgress = useRef(reduced ? 1 : 0);
  const strapProgress = useRef(reduced ? 1 : 0);

  const totalLength = 3 * AGGLO_20.length + 2 * JOINT;
  const pallet = useMemo(
    () => palletBoxes(totalLength + 0.3, wall.depth + 0.4),
    [totalLength, wall.depth],
  );

  // Wall top course pivot for the scroll tilt.
  const topCourse = wall.courses - 1;
  const pivot = useMemo(
    () => new THREE.Vector3(-totalLength / 2, PALLET_TOP + topCourse * 2.03, 0),
    [totalLength, topCourse],
  );

  const blockState = useRef<BlockState>(() => undefined);
  blockState.current = (item, out) => {
    const t = time.current - item.start;
    const p = clamp01(t / DROP);
    let y = item.y;
    let rx = 0;
    let ry = 0;
    let rz = 0;
    let s = 1;
    if (t < 0) {
      s = 0;
    } else if (p < 0.64) {
      const k = p / 0.64;
      y = item.y + 7 * (1 - k * k);
      rx = item.rx * (1 - k);
      ry = item.ry * (1 - k);
      rz = item.rz * (1 - k);
    } else if (p < 1) {
      const k = (p - 0.64) / 0.36;
      const bounce = Math.sin(Math.PI * k) * (1 - k);
      y = item.y + 0.09 * bounce;
      rx = item.rx * 0.12 * bounce;
      rz = -item.rz * 0.14 * bounce;
    }
    out.position.set(item.x, y, item.z);
    out.rotation.set(rx, ry, rz);
    out.scale.setScalar(s);
    // Scroll: the top course lifts and tilts slightly around its left edge.
    if (item.course === topCourse && scroll.current > 0.001) {
      const angle = -0.1 * scroll.current;
      const dx = out.position.x - pivot.x;
      const dy = out.position.y - pivot.y;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      out.position.x = pivot.x + dx * cos - dy * sin;
      out.position.y = pivot.y + dx * sin + dy * cos + 0.5 * scroll.current;
      out.rotation.z += angle;
    }
  };

  const groups = useMemo(
    () =>
      ([0, 1] as const)
        .flatMap((variant) => [
          {
            key: `f${variant}`,
            geometry: full,
            material: materials[variant],
            items: wall.items.filter((i) => !i.half && i.variant === variant),
          },
          {
            key: `h${variant}`,
            geometry: halfGeo,
            material: materials[variant],
            items: wall.items.filter((i) => i.half && i.variant === variant),
          },
        ])
        .filter((g) => g.items.length > 0),
    [full, halfGeo, materials, wall.items],
  );

  // Strap: two vertical loops + one belt, grown piece by piece.
  const H = wall.height;
  const zf = wall.depth / 2 + 0.03;
  const straps = useMemo<Box[]>(() => {
    const boxes: Box[] = [];
    for (const x of [-totalLength / 3.2, totalLength / 3.2]) {
      boxes.push({ p: [x, (PALLET_TOP + H) / 2, zf], s: [0.22, H - PALLET_TOP, 0.03] });
      boxes.push({ p: [x, H + 0.02, 0], s: [0.22, 0.03, wall.depth + 0.06] });
      boxes.push({ p: [x, (PALLET_TOP + H) / 2, -zf], s: [0.22, H - PALLET_TOP, 0.03] });
    }
    const beltY = PALLET_TOP + (H - PALLET_TOP) * 0.52;
    boxes.push({ p: [0, beltY, zf], s: [totalLength + 0.06, 0.22, 0.03] });
    boxes.push({ p: [0, beltY, -zf], s: [totalLength + 0.06, 0.22, 0.03] });
    return boxes;
  }, [H, totalLength, wall.depth, zf]);

  const strapUpdate = useMemo(
    () => (i: number, box: Box, out: THREE.Object3D) => {
      const p = strapProgress.current;
      // Pieces 0..5 are loops (front, top, back), 6..7 the belt.
      const order = i < 6 ? (i % 3) / 3 : 0.35 + (i - 6) * 0.3;
      const local = clamp01((p - order) / 0.4);
      if (i < 6) {
        const axis = i % 3 === 1 ? "z" : "y";
        if (axis === "y") {
          const full = box.s[1];
          out.scale.y = Math.max(0.0001, full * local);
          out.position.y = PALLET_TOP + (full * local) / 2;
        } else {
          out.scale.z = Math.max(0.0001, box.s[2] * local);
        }
      } else {
        out.scale.x = Math.max(0.0001, box.s[0] * local);
      }
      return p < 1.01 && p > -0.01;
    },
    [],
  );

  const { camera, size, invalidate } = useThree();
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  useEffect(() => {
    if (reduced || lite || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, lite]);

  useEffect(() => {
    if (!reduced) return;
    const onScroll = () => invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduced, invalidate]);

  const target = useMemo(() => new THREE.Vector3(), []);
  const startClock = useRef<number | null>(null);

  useFrame((state) => {
    if (!reduced) {
      if (startClock.current === null) startClock.current = state.clock.elapsedTime;
      time.current = state.clock.elapsedTime - startClock.current;
    }
    const t = time.current;
    const building = t < wall.end + 0.1;
    strapProgress.current = clamp01((t - wall.end + 0.05) / 0.9);
    ringProgress.current = easeInOut(clamp01((t - wall.end - 0.35) / 1.4));

    // Scroll progress of the hero (0 at top, 1 when scrolled out).
    let s = 0;
    if (!reduced && scrollTarget) {
      const rect = scrollTarget.getBoundingClientRect();
      s = clamp01(-rect.top / Math.max(1, rect.height));
    }
    const scrollChanged = Math.abs(s - scroll.current) > 0.0005;
    scroll.current = s;
    dirty.current = building || scrollChanged || t < wall.end + 0.8 || reduced;

    // Camera: fixed on lite / reduced; otherwise slow orbit ±8° + pointer parallax ≤ 4°.
    const p = pointer.current;
    p.x += (p.tx - p.x) * 0.05;
    p.y += (p.ty - p.y) * 0.05;
    const idle = reduced || lite ? 0 : Math.sin(state.clock.elapsedTime * 0.16) * 8;
    const az = THREE.MathUtils.degToRad(34 + idle + p.x * 4);
    const el = THREE.MathUtils.degToRad(17 + p.y * -3 - s * 12);
    const aspect = size.width / Math.max(1, size.height);
    const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2);
    const dist =
      Math.max(15 / (Math.tan(fov) * Math.min(aspect, 1.3)), 11 / Math.tan(fov)) * (1 - s * 0.1);
    target.set(0, H * 0.62 - s * 2.2, 0);
    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * dist,
      target.y + Math.sin(el) * dist,
      target.z + Math.cos(az) * Math.cos(el) * dist,
    );
    camera.lookAt(target);
  });

  // Reduced motion: one render of the final state (plus once the textures are uploaded).
  useEffect(() => {
    if (!reduced) return;
    invalidate();
    const id = window.setTimeout(() => invalidate(), 120);
    return () => window.clearTimeout(id);
  }, [reduced, invalidate]);

  return (
    <group>
      <BoxBatch boxes={pallet} material={wood} />
      {groups.map((g) => (
        <BlockBatch
          key={g.key}
          items={g.items}
          geometry={g.geometry}
          material={g.material}
          stateRef={blockState}
          dirtyRef={dirty}
        />
      ))}
      <BoxBatch boxes={straps} material={strapMaterial} update={strapUpdate} castShadow={false} />
      <OrbitArc
        rx={12.2}
        rz={6.6}
        radius={0.17}
        color={BRAND_BLUE}
        arc={[0.08, 0.93]}
        rotation={[0.16, 0.12, -0.1]}
        y={H * 0.44}
        progressRef={ringProgress}
      />
      <OrbitArc
        rx={11.2}
        rz={5.9}
        radius={0.085}
        color={BRAND_RED}
        arc={[0.12, 0.8]}
        rotation={[0.2, 0.12, -0.06]}
        y={H * 0.36}
        progressRef={ringProgress}
      />
      {/* Range props on the ground. */}
      <mesh
        geometry={hourdis}
        material={propMaterial}
        position={[-10.8, 0, 3.6]}
        rotation={[0, 0.5, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={behaton}
        material={redMaterial}
        position={[10.2, 0, 3.8]}
        rotation={[0, -0.35, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={behaton}
        material={propMaterial}
        position={[11.4, 0, 1.9]}
        rotation={[0, -0.35, 0]}
        castShadow
        receiveShadow
      />
      <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial opacity={0.28} />
      </mesh>
      <ContactShadows
        position={[0, 0.01, 0]}
        scale={40}
        resolution={512}
        blur={2.6}
        far={5}
        opacity={0.55}
        frames={reduced ? 2 : Infinity}
      />
    </group>
  );
}

export function HeroScene({ reduced, lite, active, scrollTarget, onReady }: HeroSceneProps) {
  return (
    <Canvas
      shadows={!lite}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 26, near: 1, far: 300, position: [30, 14, 40] }}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      onCreated={() => onReady?.()}
      aria-hidden="true"
    >
      <Studio shadows={!lite} />
      <HeroWall reduced={reduced} lite={lite} scrollTarget={scrollTarget ?? null} />
    </Canvas>
  );
}

/* -------------------------------------------------------------------------- */
/* Range object: one product (or a small group of pavés), on demand           */
/* -------------------------------------------------------------------------- */

export type RangeObjectProps = {
  category: ProductCategory;
  product?: Pick<Product, "slug" | "dimensions" | "height"> | null;
  thickness?: 6 | 8;
  /** "hover": static, turns slowly while hovered. "drag": rotatable, auto-rotating. */
  mode: "hover" | "drag";
  hovered?: boolean;
  reduced: boolean;
  active: boolean;
  onReady?: () => void;
};

function PlacedObject({
  placed,
  material,
  redMaterial,
}: {
  placed: Placed;
  material: THREE.Material;
  redMaterial: THREE.Material;
}) {
  const geometry = geometryFor(placed.spec);
  return (
    <mesh
      geometry={geometry}
      material={placed.tint ? redMaterial : material}
      position={placed.position}
      rotation={placed.rotation ?? [0, 0, 0]}
      castShadow
      receiveShadow
    />
  );
}

function RangeObjectModel({
  category,
  product,
  thickness = 8,
  mode,
  hovered,
  reduced,
}: Omit<RangeObjectProps, "active" | "onReady">) {
  const material = useMemo(() => createConcreteMaterial({ roughness: 0.9 }), []);
  const redMaterial = useMemo(
    () => createConcreteMaterial({ roughness: 0.88, tint: "#c98a7c" }),
    [],
  );
  const composition = useMemo(
    () => compositionFor(category, product ?? null, thickness),
    [category, product, thickness],
  );
  const bounds = useMemo(() => {
    const box = new THREE.Box3();
    for (const placed of composition) {
      const geometry = geometryFor(placed.spec);
      const b = geometry.boundingBox!.clone();
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(...placed.position),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...(placed.rotation ?? [0, 0, 0]))),
        new THREE.Vector3(1, 1, 1),
      );
      box.union(b.applyMatrix4(m));
    }
    return box;
  }, [composition]);
  const center = bounds.getCenter(new THREE.Vector3());
  const radius = bounds.getBoundingSphere(new THREE.Sphere()).radius;

  const group = useRef<THREE.Group>(null);
  const appear = useRef(reduced ? 1 : 0);
  const { camera, invalidate } = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const dist = (radius * 1.08) / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2));
    const el = THREE.MathUtils.degToRad(category === "paves" ? 38 : 24);
    const az = THREE.MathUtils.degToRad(category === "bordures" ? 52 : 36);
    cam.position.set(
      Math.sin(az) * Math.cos(el) * dist,
      center.y + Math.sin(el) * dist,
      Math.cos(az) * Math.cos(el) * dist,
    );
    cam.lookAt(0, center.y, 0);
    cam.near = dist / 20;
    cam.far = dist * 6;
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, radius, center.y, category, invalidate]);

  // Swap animation when the composition changes (morph between ranges / references).
  useEffect(() => {
    appear.current = reduced ? 1 : 0;
    invalidate();
  }, [composition, reduced, invalidate]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    let animating = false;
    if (appear.current < 1) {
      appear.current = Math.min(1, appear.current + delta / 0.55);
      const k = easeOutBack(appear.current);
      g.scale.setScalar(Math.max(0.001, k));
      g.rotation.y = -0.9 * (1 - appear.current);
      animating = true;
    } else {
      g.scale.setScalar(1);
    }
    if (mode === "hover" && hovered && !reduced) {
      g.rotation.y += delta * 0.6;
      animating = true;
    }
    if (animating) invalidate();
  });

  return (
    <group ref={group}>
      <group position={[-center.x, 0, -center.z]}>
        {composition.map((placed, i) => (
          <PlacedObject key={i} placed={placed} material={material} redMaterial={redMaterial} />
        ))}
      </group>
    </group>
  );
}

export function RangeObjectScene(props: RangeObjectProps) {
  const { mode, reduced, active, onReady } = props;
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 24, position: [8, 5, 8] }}
      frameloop={!active ? "never" : mode === "drag" && !reduced ? "always" : "demand"}
      onCreated={() => onReady?.()}
    >
      <Studio shadows span={7} />
      <RangeObjectModel {...props} />
      <ContactShadows
        position={[0, 0.005, 0]}
        scale={16}
        resolution={256}
        blur={2.2}
        far={3}
        opacity={0.5}
        frames={mode === "drag" ? Infinity : 4}
      />
      {mode === "drag" && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!reduced}
          autoRotateSpeed={0.9}
          minPolarAngle={0.5}
          maxPolarAngle={1.45}
          target={[0, 0.6, 0]}
        />
      )}
    </Canvas>
  );
}

/* -------------------------------------------------------------------------- */
/* 404: a wall with one block missing, the block wobbling above its slot       */
/* -------------------------------------------------------------------------- */

function MissingWallModel({ reduced }: { reduced: boolean }) {
  const materials = useConcreteMaterials();
  const full = geometryFor(AGGLO_20);
  const halfGeo = geometryFor(HALF_AGGLO_20);
  const L = AGGLO_20.length + JOINT;
  const items = useMemo(() => {
    const list: BlockItem[] = [];
    const base = { start: 0, rx: 0, ry: 0, rz: 0, variant: 0 as const };
    for (let c = 0; c < 3; c++) {
      const y = c * 2.03;
      const xs =
        c % 2 === 0
          ? [-L, 0, L].map((x) => ({ x, half: false }))
          : [
              { x: -L - AGGLO_20.length / 2 + HALF_AGGLO_20.length / 2 + 0.03, half: true },
              { x: -L / 2, half: false },
              { x: L / 2, half: false },
              { x: L + AGGLO_20.length / 2 - HALF_AGGLO_20.length / 2 - 0.03, half: true },
            ];
      xs.forEach(({ x, half }, i) => {
        if (c === 2 && i === 2) return; // the missing block
        list.push({ ...base, x, y, z: 0, course: c, half, variant: (i + c) % 2 === 0 ? 0 : 1 });
      });
    }
    return list;
  }, [L]);
  const state = useRef<BlockState>((item, out) => {
    out.position.set(item.x, item.y, item.z);
    out.rotation.set(0, 0, 0);
    out.scale.setScalar(1);
  });
  const dirty = useRef(true);
  const loose = useRef<THREE.Mesh>(null);
  const { invalidate } = useThree();
  useFrame((st) => {
    const m = loose.current;
    if (!m) return;
    const t = reduced ? 0.6 : st.clock.elapsedTime;
    m.position.set(L, 2 * 2.03 + 1.6 + Math.sin(t * 1.6) * 0.25, 0.4);
    m.rotation.set(0.05 + Math.sin(t * 1.3) * 0.04, -0.15, 0.12 + Math.sin(t * 2.1) * 0.07);
  });
  useEffect(() => {
    invalidate();
  }, [invalidate]);
  const groups = [0, 1]
    .flatMap((variant) => [
      {
        key: `f${variant}`,
        geometry: full,
        items: items.filter((i) => !i.half && i.variant === variant),
        material: materials[variant as 0 | 1],
      },
      {
        key: `h${variant}`,
        geometry: halfGeo,
        items: items.filter((i) => i.half && i.variant === variant),
        material: materials[variant as 0 | 1],
      },
    ])
    .filter((g) => g.items.length > 0);
  return (
    <group position={[0, 0, 0]}>
      {groups.map((g) => (
        <BlockBatch
          key={g.key}
          items={g.items}
          geometry={g.geometry}
          material={g.material}
          stateRef={state}
          dirtyRef={dirty}
        />
      ))}
      <mesh ref={loose} geometry={full} material={materials[1]} castShadow receiveShadow />
      <ContactShadows
        position={[0, 0.005, 0]}
        scale={30}
        resolution={256}
        blur={2.4}
        far={4}
        opacity={0.5}
        frames={reduced ? 2 : Infinity}
      />
    </group>
  );
}

export function MissingWallScene({
  reduced,
  active,
  onReady,
}: {
  reduced: boolean;
  active: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 26, position: [12, 9, 30] }}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      onCreated={({ camera }) => {
        camera.lookAt(0, 3.6, 0);
        onReady?.();
      }}
    >
      <Studio shadows span={12} />
      <MissingWallModel reduced={reduced} />
    </Canvas>
  );
}
