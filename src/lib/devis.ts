import { getCategory, getProduct } from "@/data/products";
import { site } from "@/config/site";

export const PROFILES = ["Entreprise BTP", "Promoteur", "Revendeur", "Particulier"] as const;
export const SUBJECTS = [
  "Matériaux de construction",
  "Préfabriqué béton",
  "Produit sur mesure",
  "Autre",
] as const;

export type Profile = (typeof PROFILES)[number];
export type Subject = (typeof SUBJECTS)[number];

export type DevisRequest = {
  profile: Profile;
  subject: Subject;
  city: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  message: string;
};

/** Build the message sent through WhatsApp or e-mail. No network call is made. */
export function submitDevis(request: DevisRequest) {
  return [
    "Bonjour Daoud Building,",
    "",
    "Je souhaite parler de mon projet\u00a0:",
    "",
    `Profil : ${request.profile}`,
    `Objet : ${request.subject}`,
    `Ville du projet : ${request.city}`,
    "",
    request.message,
    "",
    `Nom : ${request.name}`,
    request.company ? `Société : ${request.company}` : "",
    `Téléphone : ${request.phone}`,
    request.email ? `E-mail : ${request.email}` : "",
  ]
    .filter((line, index, lines) => line !== "" || lines[index - 1] !== "")
    .join("\n")
    .trim();
}

export function getDevisLinks(request: DevisRequest) {
  const message = submitDevis(request);
  const subject = `Projet — ${request.subject} — ${request.name}`;
  return {
    message,
    whatsapp: `https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent(message)}`,
    email: `mailto:${site.emails[0]}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
  };
}

/** Message and subject prefilled from ?produit=<slug> or ?gamme=<id>. */
export function getPrefill(search: { produit?: string; gamme?: string; objet?: string }) {
  const product = search.produit ? getProduct(search.produit) : undefined;
  const category = search.gamme ? getCategory(search.gamme) : undefined;
  const subject = SUBJECTS.find((s) => s === search.objet);
  if (product) {
    return {
      subject: "Préfabriqué béton" as Subject,
      message: `Je souhaite des informations sur : ${product.name} (${product.dimensions}).\n`,
    };
  }
  if (category) {
    return {
      subject: "Préfabriqué béton" as Subject,
      message: `Je souhaite des informations sur la gamme ${category.title}.\n`,
    };
  }
  return { subject, message: "" };
}
