import type { CSSProperties } from "react";

import type { SitePhoto } from "@/data/photos";

/**
 * Real photo with the site's frame: fixed ratio, cover crop, optional navy tint / blue duotone,
 * hover zoom and slow Ken Burns (both disabled with prefers-reduced-motion in CSS).
 */
export function Photo({
  photo,
  className,
  tint = "none",
  ratio,
  priority = false,
  kenburns = false,
  zoom = false,
  contain = false,
  sizes,
  alt,
}: {
  photo: SitePhoto;
  className?: string;
  tint?: "none" | "navy" | "duotone" | "dark" | "grade";
  /** CSS aspect-ratio, e.g. "4 / 3". Omit to fill the parent. */
  ratio?: string;
  priority?: boolean;
  kenburns?: boolean;
  zoom?: boolean;
  contain?: boolean;
  sizes?: string;
  /** Override alt (empty string = decorative). */
  alt?: string;
}) {
  const style: CSSProperties = ratio ? { aspectRatio: ratio } : {};
  const classes = [
    "photo",
    `photo-tint-${tint}`,
    kenburns ? "photo-kenburns" : "",
    zoom ? "photo-zoom" : "",
    contain ? "photo-contain" : "",
    ratio ? "" : "photo-fill",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={classes} style={style}>
      <img
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={alt ?? photo.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : {})}
        {...(sizes ? { sizes } : {})}
        style={photo.position && !contain ? { objectPosition: photo.position } : undefined}
      />
    </span>
  );
}
