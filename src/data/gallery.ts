import type { ProductCategory } from "./products";

export type GalleryCategory = ProductCategory | "site";

export const galleryFilters: { id: GalleryCategory | "tous"; label: string }[] = [
  { id: "tous", label: "Tout" },
  { id: "site", label: "Site & production" },
  { id: "agglos", label: "Agglos" },
  { id: "hourdis", label: "Hourdis" },
  { id: "bordures", label: "Bordures" },
  { id: "paves", label: "Pavés" },
];

export type GalleryItem = {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  /** Illustration used until a real photo is set with imagePath. */
  art:
    | { kind: "product"; slug?: string; category: ProductCategory }
    | { kind: "activity"; activity: "distribution" | "fabrication" | "sur-mesure" };
  /** Path of a real photo in /public, e.g. "/galerie/unite-production.jpg". */
  imagePath?: string;
  /** CSS object-position for the photo crop. */
  position?: string;
};

export const galleryItems: GalleryItem[] = [
  {
    id: "site-panorama",
    title: "Le site de Sidi Bibi",
    category: "site",
    caption: "Entrée, parc de produits et bâtiment administratif, sur la RN1.",
    art: { kind: "activity", activity: "distribution" },
    imagePath: "/images/site/site-panorama.webp",
  },
  {
    id: "robot-palettisation",
    title: "Palettisation robotisée",
    category: "site",
    caption: "Le robot de palettisation de notre unité de production.",
    art: { kind: "activity", activity: "fabrication" },
    imagePath: "/images/production/robot-palettisation.webp",
  },
  {
    id: "centrale-silos",
    title: "La centrale à béton",
    category: "site",
    caption: "Silos, stocks de granulats et entrée de l’unité de production.",
    art: { kind: "activity", activity: "fabrication" },
    imagePath: "/images/production/centrale-silos.webp",
  },
  {
    id: "parc-stockage-chariot",
    title: "Le parc de stockage",
    category: "site",
    caption: "Produits palettisés, prêts à rejoindre les chantiers.",
    art: { kind: "activity", activity: "distribution" },
    imagePath: "/images/stock/parc-stockage-chariot.webp",
  },
  {
    id: "agglos-palette",
    title: "Agglos béton",
    category: "agglos",
    caption: "Agglos cerclés sur palettes.",
    art: { kind: "product", category: "agglos", slug: "agglo-20x20x50" },
    imagePath: "/images/produits/agglos-palette.webp",
  },
  {
    id: "presentoir-paves",
    title: "Pavés Behaton, Holanda et Uni",
    category: "paves",
    caption: "Les trois formats de pavés exposés sur notre présentoir.",
    art: { kind: "product", category: "paves" },
    imagePath: "/images/showroom/presentoir-paves.webp",
    position: "50% 15%",
  },
  {
    id: "hourdis-palette",
    title: "Hourdis béton",
    category: "hourdis",
    caption: "Hourdis pour la réalisation des planchers.",
    art: { kind: "product", category: "hourdis", slug: "hourdis-16x20x53" },
    imagePath: "/images/produits/hourdis-palette.webp",
  },
  {
    id: "entree-usine",
    title: "L’entrée du site",
    category: "site",
    caption: "Palettes d’agglos et de pavés à l’entrée de notre site.",
    art: { kind: "activity", activity: "distribution" },
    imagePath: "/images/site/entree-usine.webp",
  },
  {
    id: "pave-uni",
    title: "Pavé Uni",
    category: "paves",
    caption: "Pavés Uni, rouges et gris.",
    art: { kind: "product", category: "paves", slug: "pave-uni" },
    imagePath: "/images/produits/pave-uni.webp",
  },
  {
    id: "presentoir-agglos",
    title: "Agglos exposés",
    category: "agglos",
    caption: "Agglos présentés sur le présentoir Daoud Building.",
    art: { kind: "product", category: "agglos" },
    imagePath: "/images/showroom/presentoir-agglos.webp",
    position: "50% 30%",
  },
  {
    id: "bordure",
    title: "Bordure béton",
    category: "bordures",
    caption: "Bordure pour la voirie et les aménagements extérieurs.",
    art: { kind: "product", category: "bordures", slug: "bordure-t2" },
    imagePath: "/images/produits/bordure.webp",
  },
  {
    id: "parc-stockage",
    title: "Stock d’agglos",
    category: "site",
    caption: "Agglos palettisés sur notre parc de stockage.",
    art: { kind: "activity", activity: "distribution" },
    imagePath: "/images/stock/parc-stockage.webp",
  },
  {
    id: "pave-holanda",
    title: "Pavé Holanda",
    category: "paves",
    caption: "Pavés Holanda jaunes, rouges et gris.",
    art: { kind: "product", category: "paves", slug: "pave-holanda" },
    imagePath: "/images/produits/pave-holanda.webp",
  },
  {
    id: "presentoir-hourdis",
    title: "Hourdis exposés",
    category: "hourdis",
    caption: "Hourdis présentés sur le présentoir Daoud Building.",
    art: { kind: "product", category: "hourdis" },
    imagePath: "/images/showroom/presentoir-hourdis.webp",
    position: "50% 30%",
  },
  {
    id: "facade-route",
    title: "Le site depuis la RN1",
    category: "site",
    caption: "Notre site, visible depuis la route nationale 1.",
    art: { kind: "activity", activity: "distribution" },
    imagePath: "/images/site/facade-route.webp",
    position: "72% 30%",
  },
  {
    id: "pave-behaton",
    title: "Pavé Behaton",
    category: "paves",
    caption: "Pavés Behaton, rouges et gris.",
    art: { kind: "product", category: "paves", slug: "pave-behaton" },
    imagePath: "/images/produits/pave-behaton.webp",
  },
  {
    id: "presentoir-agglos-hourdis",
    title: "Agglos et hourdis",
    category: "agglos",
    caption: "Agglos et hourdis exposés sur notre présentoir.",
    art: { kind: "product", category: "agglos" },
    imagePath: "/images/showroom/presentoir-agglos-hourdis.webp",
    position: "50% 30%",
  },
  {
    id: "pave-behaton-pose",
    title: "Pavés posés",
    category: "paves",
    caption: "Surface de pavés Behaton posés.",
    art: { kind: "product", category: "paves", slug: "pave-behaton" },
    imagePath: "/images/produits/pave-behaton-pose.webp",
  },
  {
    id: "dalles-exposition",
    title: "Échantillons exposés",
    category: "site",
    caption: "Échantillons exposés sur notre site.",
    art: { kind: "activity", activity: "sur-mesure" },
    imagePath: "/images/showroom/dalles-exposition.webp",
  },
];
