import { getProduct } from "@/data/products";
import { site } from "@/config/site";

export type DevisRequest = {
  profile: string;
  projectType: string;
  city: string;
  date: string;
  productSlugs: string[];
  quantity: string;
  unit: string;
  contactName: string;
  phone: string;
  email?: string;
  message?: string;
};

export function submitDevis(request: DevisRequest) {
  const requestedProducts = request.productSlugs
    .map((slug) => getProduct(slug)?.name)
    .filter((name): name is string => Boolean(name));

  return [
    "Bonjour Daoud Building, je souhaite un devis pour :",
    "",
    `Profil : ${request.profile}`,
    `Projet : ${request.projectType}`,
    `Ville : ${request.city}`,
    `Produits : ${requestedProducts.join(", ")}`,
    `Quantité indicative : ${request.quantity} ${request.unit}`,
    request.date ? `Date souhaitée : ${request.date}` : "",
    "",
    `Nom : ${request.contactName}`,
    `Téléphone : ${request.phone}`,
    request.email ? `E-mail : ${request.email}` : "",
    request.message ? `Précisions : ${request.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function getDevisLinks(request: DevisRequest) {
  const message = submitDevis(request);
  return {
    whatsapp: `https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent(message)}`,
    email: `mailto:${site.emails[0]}?subject=${encodeURIComponent("Demande de devis — Daoud Building")}&body=${encodeURIComponent(message)}`,
  };
}