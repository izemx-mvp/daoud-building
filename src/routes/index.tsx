import { createFileRoute } from "@tanstack/react-router";

import { HomeHero } from "@/components/sections/hero";
import {
  AboutManifesto,
  ActivityRows,
  CatalogueTilt,
  FinalCta,
  GalleryStrip,
  HOME_SECTIONS,
  PlantCollage,
  RangesShowcase,
  WhySection,
} from "@/components/sections/home";
import { ProductionLine } from "@/components/sections/production-line";
import { site } from "@/config/site";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Daoud Building — bâtir le Souss avec des matériaux solides" },
      {
        name: "description",
        content:
          "Depuis 2014, Daoud Building distribue des matériaux de construction et développe le préfabriqué béton.",
      },
      {
        property: "og:title",
        content: "Daoud Building — bâtir le Souss avec des matériaux solides",
      },
      {
        property: "og:description",
        content:
          "Matériaux de construction et produits préfabriqués en béton à Sidi Bibi, près d’Agadir.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: site.name,
          description: site.description,
          telephone: site.telephone,
          email: site.emails[0],
          address: {
            "@type": "PostalAddress",
            streetAddress: site.address,
            addressLocality: "Sidi Bibi",
            addressRegion: "Chtouka – Aït Baha",
            addressCountry: "MA",
          },
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      {/* 01 — Hero, 3D wall */}
      <HomeHero />
      {/* 02 — Manifesto */}
      <AboutManifesto />
      {/* 03 — Activities */}
      <ActivityRows />
      {/* 04 — Production line (pinned horizontal) */}
      <ProductionLine counter={{ index: 4, total: HOME_SECTIONS }} />
      {/* 05 — The unit on the ground */}
      <PlantCollage />
      {/* 06 — Ranges showcase */}
      <RangesShowcase />
      {/* 07 — Values */}
      <WhySection />
      {/* 08 — Gallery strip */}
      <GalleryStrip />
      {/* 09 — Catalogue */}
      <CatalogueTilt />
      {/* 10 — Final call to action */}
      <FinalCta counter={{ index: 10, total: HOME_SECTIONS }} />
    </>
  );
}
