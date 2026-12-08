import type { ProductCategory } from "./products";

export type GalleryItem = {
  id: string;
  title: string;
  category: ProductCategory;
  caption: string;
  imagePath?: string;
};

export const galleryItems: GalleryItem[] = [
  {
    id: "agglos-collection",
    title: "Agglos béton",
    category: "agglos",
    caption: "Formats disponibles pour murs et cloisons.",
  },
  {
    id: "hourdis-collection",
    title: "Hourdis béton",
    category: "hourdis",
    caption: "Éléments de remplissage pour planchers.",
  },
  {
    id: "bordures-collection",
    title: "Bordures béton",
    category: "bordures",
    caption: "Deux références pour vos aménagements extérieurs.",
  },
  {
    id: "paves-collection",
    title: "Pavés béton",
    category: "paves",
    caption: "Formats Uni, Holanda et Behaton.",
  },
  {
    id: "agglo-detail",
    title: "Détail d’un agglo",
    category: "agglos",
    caption: "Illustration technique de la gamme agglo.",
  },
  {
    id: "pave-layout",
    title: "Formats de pavés",
    category: "paves",
    caption: "Illustration des motifs de pose et des formats.",
  },
];