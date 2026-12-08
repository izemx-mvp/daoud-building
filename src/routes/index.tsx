import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Link, createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { ProductArtwork } from "@/components/product-artwork";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/page-sections";
import { site } from "@/config/site";
import { productCategories, products } from "@/data/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Daoud Building — bâtir le Souss avec des matériaux solides" },
      {
        name: "description",
        content: "Depuis 2014, Daoud Building distribue des matériaux de construction et développe le préfabriqué béton à Sidi Bibi.",
      },
      { property: "og:title", content: "Daoud Building — bâtir le Souss avec des matériaux solides" },
      {
        property: "og:description",
        content: "Matériaux de construction et produits préfabriqués en béton à Sidi Bibi, près d’Agadir.",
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
      <section className="home-hero container-wide">
        <div className="home-hero-copy">
          <p className="eyebrow"><span className="eyebrow-mark" />Matériaux de construction · Préfabriqué béton</p>
          <h1>Des matériaux solides pour bâtir le <span>Souss.</span></h1>
          <p className="hero-description">
            Depuis 2014, Daoud Building accompagne les chantiers de la région avec des matériaux de construction et des produits préfabriqués en béton.
          </p>
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link to="/produits">Découvrir nos produits <ArrowRight size={17} /></Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/contact">Demander un devis <ArrowUpRight size={16} /></Link>
            </Button>
          </div>
          <div className="hero-meta">
            <span className="hero-meta-mark" aria-hidden="true" />
            <span>Disponibilité · Service · Qualité</span>
          </div>
        </div>
        <div className="home-hero-art">
          <span className="hero-art-label">Préfabriqué béton</span>
          <ProductArtwork category="agglos" label="Illustration isométrique d’un agglo en béton avec lignes de mesure" />
          <span className="hero-art-coordinates">SIDI BIBI · RN1</span>
        </div>
        <div className="hero-bottom-rule" aria-hidden="true"><span /></div>
      </section>

      <section className="figures-band" aria-label="Daoud Building en chiffres">
        <div className="container-wide figures-grid">
          <div><strong>2014</strong><span>Depuis</span></div>
          <div><strong>04</strong><span>Gammes</span></div>
          <div><strong>11</strong><span>Références</span></div>
          <div><strong>Souss-Massa</strong><span>Zone de livraison</span></div>
        </div>
      </section>

      <section id="gammes" className="section-space container-wide">
        <Reveal>
          <SectionHeading
            eyebrow="Nos produits"
            title="Quatre gammes, des formats précis."
            description="Des références clairement décrites pour choisir selon les besoins de votre ouvrage."
            action={<Link className="text-link" to="/produits">Voir le catalogue <ArrowUpRight size={15} /></Link>}
          />
        </Reveal>
        <div className="range-grid">
          {productCategories.map((category, index) => {
            const first = products.find((product) => product.category === category.id);
            return (
              <Reveal key={category.id} delay={index * 0.06}>
                <Link to="/produits/$categorie" params={{ categorie: category.id }} className="range-card">
                  <span className="range-card-number">{category.index}</span>
                  <span className="range-card-art">
                    {first && <ProductArtwork category={category.id} compact label={category.title} />}
                  </span>
                  <span className="range-card-copy">
                    <span className="range-card-kicker">{category.application}</span>
                    <strong>{category.title}</strong>
                    <span className="range-card-link">Découvrir la gamme <ArrowUpRight size={16} /></span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="why-band">
        <div className="container-wide why-layout">
          <Reveal>
            <SectionHeading
              eyebrow="Notre engagement"
              title="Le sérieux du chantier, à chaque étape."
              description="Une entreprise ancrée dans le Souss, attentive aux besoins de ses clients et à la qualité de son service."
              inverse
            />
          </Reveal>
          <div className="values-list">
            {[
              "Installations industrielles innovantes",
              "Engagement et sérieux",
              "Produits de haute qualité",
              "Accompagnement et service efficaces",
              "Compétences et savoir-faire",
            ].map((value, index) => (
              <Reveal key={value} delay={index * 0.05}>
                <div className="value-row"><span>{String(index + 1).padStart(2, "0")}</span><strong>{value}</strong><Check size={17} aria-hidden="true" /></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space container-wide">
        <Reveal>
          <SectionHeading
            eyebrow="Sélection produits"
            title="Des références à consulter."
            description="Dimensions et caractéristiques communiquées par gamme."
            action={<Link className="text-link" to="/produits">Toutes les références <ArrowUpRight size={15} /></Link>}
          />
        </Reveal>
        <div className="product-grid">
          {products.slice(0, 4).map((product, index) => <ProductCard key={product.slug} product={product} index={index} />)}
        </div>
      </section>

      <section className="home-cta-band">
        <div className="container-wide home-cta-inner">
          <div><p className="eyebrow"><span className="eyebrow-mark" />Daoud Building · Sidi Bibi</p><h2>Parlons de votre projet.</h2><p>Notre équipe est à votre écoute pour préparer votre demande de devis.</p></div>
          <Button asChild size="lg"><Link to="/contact">Contacter l’équipe <ArrowUpRight size={16} /></Link></Button>
        </div>
      </section>
    </>
  );
}