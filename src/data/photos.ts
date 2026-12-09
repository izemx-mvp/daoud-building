/**
 * Real photos of Daoud Building (from the client's existing website), optimized WebP in
 * /public/images. Width/height are the intrinsic sizes, used to reserve space (no layout shift).
 */
export type SitePhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** CSS object-position for cover crops. */
  position?: string;
};

const p = (
  src: string,
  width: number,
  height: number,
  alt: string,
  position?: string,
): SitePhoto => ({
  src: `/images/${src}.webp`,
  width,
  height,
  alt,
  ...(position ? { position } : {}),
});

export const photos = {
  sitePanorama: p(
    "site/site-panorama",
    1600,
    720,
    "Le site Daoud Building à Sidi Bibi : entrée, palettes de produits et bâtiment administratif",
    "60% 55%",
  ),
  entreeUsine: p(
    "site/entree-usine",
    1600,
    1197,
    "Entrée du site Daoud Building, encadrée de palettes d’agglos et de pavés",
    "50% 60%",
  ),
  facadeRoute: p(
    "site/facade-route",
    1600,
    1197,
    "Le site Daoud Building vu depuis la route nationale 1",
    "72% 28%",
  ),
  robot: p(
    "production/robot-palettisation",
    870,
    667,
    "Robot de palettisation dans l’unité de production Daoud Building",
    "45% 40%",
  ),
  centrale: p(
    "production/centrale-silos",
    1600,
    1197,
    "Centrale à béton et silos de l’unité de production",
    "60% 45%",
  ),
  stockChariot: p(
    "stock/parc-stockage-chariot",
    1600,
    1197,
    "Parc de stockage de produits palettisés avec un chariot élévateur",
    "40% 62%",
  ),
  stock: p("stock/parc-stockage", 1600, 1197, "Parc de stockage d’agglos palettisés", "50% 62%"),
  agglosPalette: p(
    "produits/agglos-palette",
    1265,
    569,
    "Agglo en béton posé sur des palettes d’agglos cerclées",
    "40% 50%",
  ),
  hourdisPalette: p(
    "produits/hourdis-palette",
    569,
    498,
    "Hourdis en béton sur une pile de hourdis",
  ),
  bordure: p("produits/bordure", 500, 500, "Bordure en béton"),
  paveUni: p("produits/pave-uni", 781, 568, "Pavés Uni rouges et gris"),
  paveHolanda: p("produits/pave-holanda", 569, 426, "Pavés Holanda jaunes, rouges et gris"),
  paveBehaton: p("produits/pave-behaton", 569, 426, "Pavés Behaton rouges et gris"),
  paveBehatonPose: p("produits/pave-behaton-pose", 782, 500, "Surface de pavés Behaton posés"),
  presentoirAgglos: p(
    "showroom/presentoir-agglos",
    1600,
    1197,
    "Agglos exposés sur le présentoir Daoud Building",
    "50% 35%",
  ),
  presentoirHourdis: p(
    "showroom/presentoir-hourdis",
    1600,
    1197,
    "Hourdis exposés sur le présentoir Daoud Building",
    "50% 40%",
  ),
  presentoirAgglosHourdis: p(
    "showroom/presentoir-agglos-hourdis",
    1600,
    1197,
    "Agglos et hourdis exposés sur le présentoir Daoud Building",
    "50% 35%",
  ),
  presentoirPaves: p(
    "showroom/presentoir-paves",
    1600,
    1197,
    "Pavés Behaton, Holanda et Uni exposés sur le présentoir Daoud Building",
    "50% 18%",
  ),
  dallesExposition: p(
    "showroom/dalles-exposition",
    1096,
    1280,
    "Échantillons exposés sur le site Daoud Building",
  ),
} as const;

export type PhotoKey = keyof typeof photos;

/** Main photo and showroom photo per product range. */
export const rangePhotos: Record<
  "agglos" | "hourdis" | "bordures" | "paves",
  { main: SitePhoto; showroom: SitePhoto | null; contain?: boolean }
> = {
  agglos: { main: photos.agglosPalette, showroom: photos.presentoirAgglos },
  hourdis: { main: photos.hourdisPalette, showroom: photos.presentoirHourdis },
  bordures: { main: photos.bordure, showroom: null, contain: true },
  paves: { main: photos.paveBehatonPose, showroom: photos.presentoirPaves },
};

/** Photo illustrating each activity. */
export const activityPhotos = {
  distribution: photos.stockChariot,
  fabrication: photos.robot,
  "sur-mesure": photos.presentoirPaves,
} as const;

/** The site photo whose path matches (gallery items store their photo by path). */
export const photoByPath = (path: string | undefined): SitePhoto | undefined =>
  path ? Object.values(photos).find((photo) => photo.src === path) : undefined;
