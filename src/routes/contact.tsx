import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

import { PageIntro } from "@/components/page-sections";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { produit?: string } => ({
    ...(typeof search.produit === "string" ? { produit: search.produit } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Contact et devis — Daoud Building" },
      { name: "description", content: "Contactez Daoud Building à Sidi Bibi pour une demande de devis en matériaux de construction et produits préfabriqués." },
      { property: "og:title", content: "Contact et devis — Daoud Building" },
      { property: "og:description", content: "Parlons de votre projet de construction dans le Souss-Massa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="Parlons de votre projet." description="Contactez notre équipe pour préparer votre demande de devis." index="04" />
      <section className="section-space container-wide contact-layout">
        <div className="contact-details">
          <a href={`tel:${site.telephone.replace(/[^\d+]/g, "")}`}><Phone size={20} /><span><small>Téléphone</small><strong>{site.telephone}</strong></span></a>
          <a href={`https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent("Bonjour Daoud Building, je souhaite un devis pour : ")}`} target="_blank" rel="noreferrer"><span className="contact-icon">W</span><span><small>WhatsApp</small><strong>{site.whatsapp}</strong></span></a>
          {site.emails.map((email) => <a key={email} href={`mailto:${email}`}><Mail size={20} /><span><small>E-mail</small><strong>{email}</strong></span></a>)}
          <div className="contact-address"><MapPin size={20} /><span><small>Nous trouver</small><strong>{site.address}</strong></span></div>
        </div>
        <div className="contact-action-panel">
          <p className="eyebrow"><span className="eyebrow-mark" />Demande de devis</p>
          <h2>Un besoin en matériaux ou en produits préfabriqués ?</h2>
          <p>Indiquez votre besoin par téléphone, WhatsApp ou e-mail. Notre équipe vous répondra directement.</p>
          <Button asChild><a href={`https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent("Bonjour Daoud Building, je souhaite un devis pour : ")}`} target="_blank" rel="noreferrer">Écrire sur WhatsApp <ArrowUpRight size={16} /></a></Button>
        </div>
      </section>
    </>
  );
}