import { useEffect, useRef, useState } from "react";

import { STACK_BLOCKS, TONES } from "@/components/brand/block-stack";

const SOURCES = {
  color: "/logo-daoud-building.png",
  white: "/logo-daoud-building-blanc.png",
} as const;

/** Inline wordmark used until the logo PNG files are placed in /public. */
function Wordmark({
  variant,
  className,
}: {
  variant: "color" | "white";
  className?: string | undefined;
}) {
  const text = variant === "white" ? "#ffffff" : "var(--brand-blue)";
  const sub = variant === "white" ? "var(--brand-light)" : "var(--brand-navy)";
  return (
    <svg
      className={`logo logo-wordmark ${className ?? ""}`}
      viewBox="0 0 250 64"
      role="img"
      aria-label="Daoud Building"
    >
      {STACK_BLOCKS.map((block, i) => (
        <rect
          key={i}
          x={block.col * 21}
          y={8 + block.row * 16}
          width="20"
          height="15"
          fill={TONES[block.tone]}
        />
      ))}
      <text
        x="52"
        y="33"
        fill={text}
        fontFamily="Archivo, sans-serif"
        fontWeight="800"
        fontSize="23"
        letterSpacing="-0.4"
      >
        DAOUD BUILDING
      </text>
      <text
        x="53"
        y="52"
        fill={sub}
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        fontSize="8.4"
        letterSpacing="2.2"
      >
        DISPONIBILITÉ · SERVICE · QUALITÉ
      </text>
    </svg>
  );
}

/**
 * Horizontal Daoud Building logo, read from /public. While the PNG is missing, an inline
 * wordmark in the brand colours is shown instead of a broken image.
 */
export function Logo({
  variant = "color",
  className,
}: {
  variant?: "color" | "white";
  className?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [variant]);

  if (failed) return <Wordmark variant={variant} className={className} />;

  return (
    <img
      ref={ref}
      className={`logo logo-${variant} ${className ?? ""}`}
      src={SOURCES[variant]}
      alt="Daoud Building"
      width={220}
      height={64}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
