export const site = {
  name: "DAOUD BUILDING",
  tagline: "Disponibilité · Service · Qualité",
  description:
    "Matériaux de construction et produits préfabriqués en béton à Sidi Bibi, dans la région d’Agadir.",
  address: "Route Nationale 1, CR Sidi Bibi, Chtouka – Aït Baha",
  region: "Souss-Massa, près d’Agadir",
  telephone: "+212 5 28 81 50 00",
  whatsapp: "+212 6 23 56 55 55",
  whatsappDigits: "212623565555",
  emails: ["contact@daoudbuilding.com", "daoud.building22@gmail.com"],
  catalogue: "/catalogue.pdf",
  social: [
    { label: "Facebook", href: "https://www.facebook.com/" },
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "YouTube", href: "https://www.youtube.com/" },
  ],
} as const;

export const navigation = [
  { label: "Accueil", href: "/" },
  { label: "L’entreprise", href: "/entreprise" },
  { label: "Produits", href: "/produits" },
  { label: "Galerie", href: "/galerie" },
  { label: "Contact", href: "/contact" },
] as const;