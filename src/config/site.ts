export const site = {
  name: "DAOUD BUILDING",
  tagline: "Disponibilité · Service · Qualité",
  description:
    "Matériaux de construction et produits préfabriqués en béton à Sidi Bibi, dans la région d’Agadir.",
  activitySummary:
    "Depuis 2014, Daoud Building distribue des matériaux de construction locaux et importés et développe une unité de préfabriqué béton de nouvelle génération.",
  address: "Route Nationale 1, CR Sidi Bibi, Chtouka – Aït Baha",
  region: "Souss-Massa, près d’Agadir",
  since: 2014,
  telephone: "+212 5 28 81 50 00",
  whatsapp: "+212 6 23 56 55 55",
  whatsappDigits: "212623565555",
  emails: ["contact@daoudbuilding.com", "daoud.building22@gmail.com"],
  catalogue: "/catalogue.pdf",
  coordinates: { lat: 30.25755, lng: -9.51863 },
  coordinatesLabel: "30°15′27″N · 9°31′07″W",
  social: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=100088220575678" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/daoud-building-729310221/" },
  ],
} as const;

export const navigation = [
  { label: "Accueil", href: "/" },
  { label: "L’entreprise", href: "/entreprise" },
  { label: "Nos activités", href: "/activites" },
  { label: "Notre production", href: "/production" },
  { label: "Galerie", href: "/galerie" },
  { label: "Contact", href: "/contact" },
] as const;

export const telHref = (value: string) => `tel:${value.replace(/[^\d+]/g, "")}`;

export const whatsappHref = (
  text = "Bonjour Daoud Building, je souhaite parler de mon projet : ",
) => `https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent(text)}`;

/** Exact Google Maps place: Daoud Building, Sidi Bibi. */
export const mapEmbedSrc =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3446.2818162907643!2d-9.518630024438117!3d30.257550574816953!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xdb3c0c1ee2cc4df%3A0x92dd48c8262478be!2sDaoud%20Building!5e0!3m2!1sfr!2sma!4v1796820397052!5m2!1sfr!2sma";

export const mapLinkHref = "https://maps.app.goo.gl/i6y1nc9xMidTSWQv7";
