import { path, type P3 } from "@/components/art/iso";
import { IsoScene, circleZ, line, type SceneItem } from "@/components/art/scene";
import type { ActivityId } from "@/data/company";

/* Ground slab with a light grid, shared by the scenes. */
function ground(x0: number, z0: number, x1: number, z1: number, step = 20): SceneItem {
  const pts: P3[] = [
    [x0, 0, z0],
    [x1, 0, z0],
    [x1, 0, z1],
    [x0, 0, z1],
  ];
  return {
    kind: "custom",
    depth: -1000,
    points: pts,
    render: (f) => {
      const lines: string[] = [];
      for (let x = x0 + step; x < x1; x += step) lines.push(line([x, 0, z0], [x, 0, z1], f));
      for (let z = z0 + step; z < z1; z += step) lines.push(line([x0, 0, z], [x1, 0, z], f));
      return (
        <g>
          <path d={path(pts, f)} className="scene-ground" />
          <path d={lines.join("")} className="scene-ground-grid" />
        </g>
      );
    },
  };
}

function pallet(
  x: number,
  z: number,
  l: number,
  w: number,
  h: number,
  palette: "blue" | "light" | "concrete",
  courses: number,
): SceneItem[] {
  return [
    { kind: "box", at: [x, 0, z], size: [l, 3, w], palette: "concrete" },
    { kind: "box", at: [x + 1, 3, z + 1], size: [l - 2, h, w - 2], palette, courses },
  ];
}

/* -------------------------------------------------------------------------- */

export function DistributionArt({ className }: { className?: string | undefined }) {
  const items: SceneItem[] = [
    ground(-12, -12, 150, 92),
    // Stock yard (back rows)
    ...pallet(0, 0, 24, 18, 18, "blue", 4),
    ...pallet(30, 0, 24, 18, 24, "light", 5),
    ...pallet(60, 0, 24, 18, 14, "blue", 3),
    ...pallet(90, 0, 24, 18, 20, "concrete", 4),
    ...pallet(0, 24, 24, 18, 12, "light", 3),
    // Truck chassis, load and cab
    { kind: "box", at: [18, 6, 56], size: [84, 5, 22], palette: "navy", depth: 70 },
    { kind: "box", at: [22, 11, 58], size: [34, 3, 18], palette: "concrete", depth: 80 },
    { kind: "box", at: [23, 14, 59], size: [32, 16, 16], palette: "blue", courses: 4, depth: 81 },
    { kind: "box", at: [60, 11, 58], size: [34, 3, 18], palette: "concrete", depth: 82 },
    { kind: "box", at: [61, 14, 59], size: [32, 11, 16], palette: "light", courses: 3, depth: 83 },
    { kind: "box", at: [102, 6, 56], size: [24, 28, 22], palette: "blue", depth: 160 },
    {
      kind: "custom",
      depth: 161,
      points: [],
      render: (f) => (
        <g>
          {/* windscreen on the side face, door line on the front face */}
          <path
            d={path(
              [
                [126, 20, 58],
                [126, 20, 76],
                [126, 31, 74],
                [126, 31, 60],
              ],
              f,
            )}
            className="scene-glass"
          />
          <path
            d={path(
              [
                [106, 18, 78],
                [120, 18, 78],
                [120, 30, 78],
                [106, 30, 78],
              ],
              f,
            )}
            className="scene-glass"
          />
          <path d={line([102, 34, 78], [126, 34, 78], f)} className="scene-accent-line" />
        </g>
      ),
    },
    {
      kind: "custom",
      depth: 500,
      points: [],
      render: (f) => (
        <g>
          {[34, 84, 114].map((cx) => (
            <g key={cx}>
              <path d={path(circleZ(cx, 6, 78, 6.5), f)} className="scene-wheel" />
              <path d={path(circleZ(cx, 6, 78.2, 2.6), f)} className="scene-hub" />
            </g>
          ))}
        </g>
      ),
    },
  ];
  return (
    <IsoScene
      items={items}
      className={className}
      label="Illustration : camion de livraison et parc de stockage de matériaux"
    />
  );
}

/* -------------------------------------------------------------------------- */

export function FabricationArt({ className }: { className?: string | undefined }) {
  const items: SceneItem[] = [
    ground(-12, -12, 160, 76),
    // Silo / hopper
    { kind: "box", at: [0, 0, 0], size: [16, 62, 16], palette: "concrete", courses: 3 },
    { kind: "box", at: [16, 46, 4], size: [16, 4, 8], palette: "navy", depth: 21 },
    // Press: base, columns, beam, mould head
    { kind: "box", at: [30, 0, 6], size: [28, 10, 30], palette: "navy", depth: 36 },
    { kind: "box", at: [30, 10, 6], size: [4, 38, 4], palette: "blue", depth: 37 },
    { kind: "box", at: [54, 10, 6], size: [4, 38, 4], palette: "blue", depth: 61 },
    { kind: "box", at: [36, 28, 14], size: [16, 8, 14], palette: "light", depth: 62 },
    { kind: "box", at: [42, 36, 19], size: [4, 10, 4], palette: "concrete", depth: 63 },
    { kind: "box", at: [30, 48, 6], size: [28, 6, 30], palette: "blue", depth: 64 },
    { kind: "box", at: [36, 10, 14], size: [16, 8, 14], palette: "concrete", depth: 62.5 },
    { kind: "box", at: [30, 10, 32], size: [4, 38, 4], palette: "blue", depth: 66 },
    { kind: "box", at: [54, 10, 32], size: [4, 38, 4], palette: "blue", depth: 90 },
    // Conveyor and legs
    { kind: "box", at: [72, 0, 20], size: [3, 8, 3], palette: "navy", depth: 40 },
    { kind: "box", at: [104, 0, 20], size: [3, 8, 3], palette: "navy", depth: 41 },
    { kind: "box", at: [130, 0, 20], size: [3, 8, 3], palette: "navy", depth: 42 },
    { kind: "box", at: [58, 8, 16], size: [80, 4, 12], palette: "concrete", depth: 74 },
    {
      kind: "custom",
      depth: 75,
      points: [],
      render: (f) => (
        <path
          d={Array.from({ length: 15 }, (_, i) =>
            line([62 + i * 5.2, 12, 16], [62 + i * 5.2, 12, 28], f),
          ).join("")}
          className="scene-roller"
        />
      ),
    },
    ...[64, 80, 96, 112].map((x, i): SceneItem => ({
      kind: "box",
      at: [x, 12, 18],
      size: [10, 6, 8],
      palette: i === 3 ? "blue" : "light",
      depth: 76 + i,
    })),
    // Pallets of finished products
    ...pallet(118, 40, 26, 20, 20, "blue", 4),
    ...pallet(88, 46, 26, 20, 14, "light", 3),
  ];
  return (
    <IsoScene
      items={items}
      className={className}
      label="Illustration : presse, convoyeur et palettes de l’unité de préfabriqué béton"
    />
  );
}

/* -------------------------------------------------------------------------- */

export function SurMesureArt({ className }: { className?: string | undefined }) {
  const sheet: P3[] = [
    [0, 1.5, 0],
    [110, 1.5, 0],
    [110, 1.5, 78],
    [0, 1.5, 78],
  ];
  const items: SceneItem[] = [
    { kind: "box", at: [0, 0, 0], size: [110, 1.5, 78], palette: "sheet", depth: -100 },
    {
      kind: "custom",
      depth: -99,
      points: sheet,
      render: (f) => {
        const grid: string[] = [];
        for (let x = 10; x < 110; x += 10) grid.push(line([x, 1.5, 0], [x, 1.5, 78], f));
        for (let z = 10; z < 78; z += 10) grid.push(line([0, 1.5, z], [110, 1.5, z], f));
        const plan = path(
          [
            [66, 1.5, 46],
            [100, 1.5, 46],
            [100, 1.5, 58],
            [80, 1.5, 58],
            [80, 1.5, 70],
            [66, 1.5, 70],
          ],
          f,
        );
        return (
          <g>
            <path d={grid.join("")} className="scene-blueprint-grid" />
            <path d={plan} className="scene-blueprint-plan" />
            <path
              d={[
                line([66, 1.5, 40], [100, 1.5, 40], f),
                line([66, 1.5, 38], [66, 1.5, 42], f),
                line([100, 1.5, 38], [100, 1.5, 42], f),
                line([104, 1.5, 46], [104, 1.5, 70], f),
                line([102, 1.5, 46], [106, 1.5, 46], f),
                line([102, 1.5, 70], [106, 1.5, 70], f),
              ].join("")}
              className="scene-blueprint-dim"
            />
            <path
              d={path(
                [
                  [4, 1.5, 62],
                  [40, 1.5, 62],
                  [40, 1.5, 74],
                  [4, 1.5, 74],
                ],
                f,
              )}
              className="scene-blueprint-plan"
            />
          </g>
        );
      },
    },
    // Custom L-shaped block on the sheet
    { kind: "box", at: [22, 1.5, 18], size: [40, 12, 22], palette: "concrete", depth: 40 },
    { kind: "box", at: [22, 13.5, 18], size: [14, 22, 22], palette: "concrete", depth: 41 },
    // Accent edge (red) on the custom block
    {
      kind: "custom",
      depth: 42,
      points: [],
      render: (f) => (
        <g>
          <path d={line([36, 35.5, 40], [36, 13.5, 40], f)} className="scene-accent-line" />
          <path d={line([36, 13.5, 40], [62, 13.5, 40], f)} className="scene-accent-line" />
          <path
            d={[
              line([22, 1.5, 45], [62, 1.5, 45], f),
              line([22, 1.5, 43], [22, 1.5, 47], f),
              line([62, 1.5, 43], [62, 1.5, 47], f),
            ].join("")}
            className="scene-blueprint-dim"
          />
          <path
            d={[
              line([16, 1.5, 40], [16, 35.5, 40], f),
              line([14, 35.5, 40], [18, 35.5, 40], f),
              line([14, 1.5, 40], [18, 1.5, 40], f),
            ].join("")}
            className="scene-dim-dark"
          />
        </g>
      ),
    },
    // Small pallet of standard blocks for contrast
    { kind: "box", at: [76, 1.5, 6], size: [22, 10, 14], palette: "blue", courses: 2, depth: 82 },
  ];
  return (
    <IsoScene
      items={items}
      className={className}
      label="Illustration : plan technique et bloc béton réalisé sur mesure"
    />
  );
}

export function ActivityArt({ activity, className }: { activity: ActivityId; className?: string }) {
  if (activity === "distribution") return <DistributionArt className={className} />;
  if (activity === "fabrication") return <FabricationArt className={className} />;
  return <SurMesureArt className={className} />;
}
