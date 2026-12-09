import { useId, type ReactNode } from "react";

import { safeId } from "@/components/art/iso";

/**
 * Logo motif: 2 × 3 stacked blocks separated by 2px gaps.
 * Blocks are listed bottom-left → top-right, in the order they are laid.
 */
export const STACK_BLOCKS = [
  { col: 0, row: 2, tone: "blue" },
  { col: 1, row: 2, tone: "light" },
  { col: 0, row: 1, tone: "light" },
  { col: 1, row: 1, tone: "blue" },
  { col: 0, row: 0, tone: "red" },
  { col: 1, row: 0, tone: "salmon" },
] as const;

export const TONES = {
  blue: "var(--brand-blue)",
  light: "var(--brand-light)",
  mid: "var(--brand-mid)",
  red: "var(--brand-red)",
  salmon: "var(--brand-salmon)",
  navy: "var(--brand-navy)",
} as const;

const BW = 40;
const BH = 22;
const GAP = 2;

type Variant = "hero" | "loader" | "divider" | "pattern" | "mini";

export function BlockStack({
  variant = "mini",
  className,
  missing,
  tone = "brand",
  label,
}: {
  variant?: Variant;
  className?: string;
  /** Index (0–5) of a block to leave out, used by the 404 page. */
  missing?: number;
  /** "brand" uses the logo colours, "inverse" white tints for blue/navy backgrounds. */
  tone?: "brand" | "inverse";
  label?: string;
}) {
  const uid = safeId(useId());
  const a11y = label
    ? { role: "img" as const, "aria-label": label }
    : { "aria-hidden": true as const };

  if (variant === "divider") {
    return (
      <span className={`block-divider ${className ?? ""}`} aria-hidden="true">
        <svg viewBox="0 0 64 14" className="block-divider-mark">
          <rect x="0" y="0" width="20" height="6" fill={TONES.blue} />
          <rect x="22" y="0" width="20" height="6" fill={TONES.light} />
          <rect x="11" y="8" width="20" height="6" fill={TONES.red} />
          <rect x="33" y="8" width="20" height="6" fill={TONES.blue} />
        </svg>
        <span className="block-divider-line" />
      </span>
    );
  }

  if (variant === "pattern") {
    const fills =
      tone === "inverse"
        ? ["oklch(1 0 0 / 0.08)", "oklch(1 0 0 / 0.04)", "oklch(1 0 0 / 0.12)"]
        : [
            "oklch(0.518 0.141 249.6 / 0.08)",
            "oklch(0.856 0.047 249.4 / 0.25)",
            "oklch(0.587 0.222 26.3 / 0.08)",
          ];
    return (
      <svg className={`block-stack-pattern ${className ?? ""}`} aria-hidden="true">
        <defs>
          <pattern id={`${uid}-p`} width="96" height="72" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="46" height="22" fill={fills[0]} />
            <rect x="48" y="0" width="46" height="22" fill={fills[1]} />
            <rect x="24" y="24" width="46" height="22" fill={fills[1]} />
            <rect x="72" y="24" width="24" height="22" fill={fills[0]} />
            <rect x="0" y="24" width="22" height="22" fill={fills[2]} />
            <rect x="0" y="48" width="46" height="22" fill={fills[0]} />
            <rect x="48" y="48" width="46" height="22" fill={fills[1]} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${uid}-p)`} />
      </svg>
    );
  }

  const width = BW * 2 + GAP;
  const height = BH * 3 + GAP * 2;
  return (
    <svg
      className={`block-stack block-stack-${variant} ${className ?? ""}`}
      viewBox={`0 0 ${width} ${height}`}
      {...a11y}
    >
      {STACK_BLOCKS.map((block, index) =>
        index === missing ? null : (
          <rect
            key={index}
            className="block-stack-block"
            style={{ ["--i" as string]: index }}
            x={block.col * (BW + GAP)}
            y={block.row * (BH + GAP)}
            width={BW}
            height={BH}
            fill={TONES[block.tone]}
          />
        ),
      )}
    </svg>
  );
}

/** Small 2 × 2 brand mark used in eyebrows. */
export function EyebrowMark() {
  return (
    <span className="eyebrow-mark" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow ${className ?? ""}`}>
      <EyebrowMark />
      {children}
    </p>
  );
}
