export const productCategories = [
  {
    id: "agglos",
    label: "Agglos",
    singular: "Agglo",
    title: "Agglos béton",
    description:
      "Des blocs pour vos murs, disponibles en plusieurs épaisseurs selon votre ouvrage.",
    application: "Murs et cloisons",
    uses: ["Murs", "Cloisons"],
    usageNotes: [
      "Choisissez l’épaisseur de l’agglo en fonction de l’ouvrage\u00a0: cloison, mur de séparation ou mur de façade.",
      "Les agglos se posent à joints décalés, rang par rang, pour une maçonnerie régulière.",
      "Notre équipe vous oriente vers le format adapté à votre chantier.",
    ],
    index: "01",
  },
  {
    id: "hourdis",
    label: "Hourdis",
    singular: "Hourdis",
    title: "Hourdis béton",
    description: "Des éléments de remplissage pour la réalisation de vos planchers.",
    application: "Planchers",
    uses: ["Planchers"],
    usageNotes: [
      "Les hourdis s’utilisent comme éléments de remplissage entre les poutrelles des planchers.",
      "La hauteur de l’hourdis se choisit selon la conception du plancher prévue pour l’ouvrage.",
      "Notre équipe vous accompagne pour identifier la référence adaptée.",
    ],
    index: "02",
  },
  {
    id: "bordures",
    label: "Bordures",
    singular: "Bordure",
    title: "Bordures béton",
    description: "Des bordures pour organiser et délimiter les aménagements extérieurs.",
    application: "Voirie et aménagements",
    uses: ["Voirie", "Aménagements extérieurs"],
    usageNotes: [
      "Les bordures délimitent chaussées, trottoirs, parkings et espaces aménagés.",
      "Deux profils sont proposés\u00a0: la T2 et la T3.",
      "Notre équipe vous aide à choisir le profil selon votre aménagement.",
    ],
    index: "03",
  },
  {
    id: "paves",
    label: "Pavés",
    singular: "Pavé",
    title: "Pavés béton",
    description: "Des pavés pour les cours, parkings et allées, en plusieurs formats.",
    application: "Cours, parkings et allées",
    uses: ["Cours", "Parkings", "Allées"],
    usageNotes: [
      "Trois formats de pavés\u00a0: Uni, Holanda et Behaton, chacun avec son motif de pose.",
      "Chaque format existe en 6 cm ou 8 cm d’épaisseur, à choisir selon l’usage de la surface.",
      "Notre équipe vous conseille sur le format et l’épaisseur adaptés à votre projet.",
    ],
    index: "04",
  },
] as const;

export type ProductCategory = (typeof productCategories)[number]["id"];

export type Product = {
  slug: string;
  name: string;
  category: ProductCategory;
  dimensions: string;
  mass?: string;
  tolerance?: string;
  wall?: string;
  length?: string;
  height?: string;
  thickness?: readonly [string, string];
  pallet?: string;
  files?: string;
  imagePath?: string;
};

export const products: Product[] = [
  {
    slug: "agglo-07x20x50",
    name: "Agglo 07 × 20 × 50",
    category: "agglos",
    dimensions: "7 × 20 × 50 cm",
    mass: "9,30 kg ± 0,5 kg",
  },
  {
    slug: "agglo-10x20x50",
    name: "Agglo 10 × 20 × 50",
    category: "agglos",
    dimensions: "10 × 20 × 50 cm",
    mass: "10,50 kg ± 0,5 kg",
  },
  {
    slug: "agglo-15x20x50",
    name: "Agglo 15 × 20 × 50",
    category: "agglos",
    dimensions: "15 × 20 × 50 cm",
  },
  {
    slug: "agglo-20x20x50",
    name: "Agglo 20 × 20 × 50",
    category: "agglos",
    dimensions: "20 × 20 × 50 cm",
    mass: "18,50 kg ± 0,5 kg",
  },
  {
    slug: "hourdis-12x20x53",
    name: "Hourdis 12 × 20 × 53",
    category: "hourdis",
    dimensions: "12 × 20 × 53 cm",
    mass: "10,50 kg ± 0,5 kg",
  },
  {
    slug: "hourdis-16x20x53",
    name: "Hourdis 16 × 20 × 53",
    category: "hourdis",
    dimensions: "16 × 20 × 53 cm",
    mass: "12,50 kg ± 0,5 kg",
    wall: "17 mm",
  },
  {
    slug: "bordure-t2",
    name: "Bordure T2",
    category: "bordures",
    dimensions: "15 × 100 × 25 cm",
  },
  {
    slug: "bordure-t3",
    name: "Bordure T3",
    category: "bordures",
    dimensions: "Longueur 100 cm · Hauteur 28 cm",
    mass: "100–105 kg",
    length: "100 cm",
    height: "28 cm",
    // TODO: confirmer la largeur de la bordure T3 avant de l’ajouter.
  },
  {
    slug: "pave-uni",
    name: "Pavé Uni",
    category: "paves",
    dimensions: "24 × 12 cm",
    tolerance: "± 1 mm",
    thickness: ["6 cm", "8 cm"] as const,
    pallet: "12 m² / palette",
  },
  {
    slug: "pave-holanda",
    name: "Pavé Holanda",
    category: "paves",
    dimensions: "19 × 9 cm",
    tolerance: "± 1 mm",
    thickness: ["6 cm", "8 cm"] as const,
    pallet: "15 m² / palette",
    files: "15 filets",
  },
  {
    slug: "pave-behaton",
    name: "Pavé Behaton",
    category: "paves",
    dimensions: "19 × 16 cm",
    tolerance: "± 1 mm",
    thickness: ["6 cm", "8 cm"] as const,
  },
];

export const getCategory = (id: string) => productCategories.find((category) => category.id === id);

export const getProduct = (slug: string) => products.find((product) => product.slug === slug);

export const getProductsInCategory = (category: ProductCategory) =>
  products.filter((product) => product.category === category);
