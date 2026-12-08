import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { PageIntro } from "@/components/page-sections";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/entreprise")({
  head: () => ({
    meta: [
      { title: "L’entreprise — Daoud Building à Sidi Bibi" },
      { name: "description", content: "Découvrez Daoud Building, distributeur de matériaux de construction depuis 2014 et acteur du préfabriqué béton dans le Souss." },
      { property: "og:title", content: "L’entreprise — Daoud Building" },
      { property: "og:description", content: "Une entreprise ancrée dans le Souss, au service des chantiers depuis 2014." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CompanyPage,
});

function CompanyPage() {
  return (
    <>
      <PageIntro eyebrow="L’entreprise" title="Une présence locale, une ambition industrielle." description="Depuis 2014, Daoud Building distribue des matériaux de construction et développe une unité de nouvelle génération dédiée au préfabriqué béton." index="01" />
      <section className="section-space container-wide">
        <div className="company-timeline">
          <article><span>01 / 2014</span><h2>La distribution</h2><p>Daoud Building commence la distribution de matériaux de construction locaux et importés.</p></article>
          <article><span>02 / Aujourd’hui</span><h2>Le préfabriqué béton</h2><p>Développement d’une unité de nouvelle génération pour les agglos, hourdis, bordures et pavés.</p></article>
        </div>
        <div className="company-statement"><p className="eyebrow"><span className="eyebrow-mark" />Notre vision</p><h2>Construire et former une équipe capable de transformer les besoins des clients en solutions, avec efficacité et expertise.</h2></div>
        <Button asChild><Link to="/contact">Nous contacter <ArrowUpRight size={16} /></Link></Button>
      </section>
    </>
  );
}