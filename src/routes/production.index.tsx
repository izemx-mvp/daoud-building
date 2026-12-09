import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SwooshWord } from "@/components/brand/swoosh";
import { CatalogueBand, CtaBand, PageIntro } from "@/components/page-sections";
import { ProductArtwork } from "@/components/product-artwork";
import { MaskLines, SectionCounter } from "@/components/fx";
import { Reveal } from "@/components/reveal";
import { RangeObject3D } from "@/components/three/lazy";
import { ProductionLine } from "@/components/sections/production-line";
import { getProductsInCategory, productCategories } from "@/data/products";
import { photos, rangePhotos } from "@/data/photos";
import { Photo } from "@/components/photo";

export const Route = createFileRoute("/production/")({
  head: () => ({
    meta: [
      { title: "Notre production — préfabriqué béton — Daoud Building" },
      {
        name: "description",
        content:
          "L’unité de préfabriqué béton de nouvelle génération de Daoud Building à Sidi Bibi : agglos, hourdis, bordures et pavés.",
      },
    ],
  }),
  component: ProductionPage,
});

function ProductionPage() {
  return (
    <>
      <PageIntro
        photo={photos.centrale}
        eyebrow="Notre production"
        index="03"
        crumbs={[{ label: "Notre production" }]}
        title={
          <>
            Le préfabriqué béton, <SwooshWord>fabriqué</SwooshWord> à Sidi Bibi.
          </>
        }
        description="Notre unité industrielle de nouvelle génération produit quatre gammes de préfabriqué béton pour les murs, les planchers, la voirie et les aménagements extérieurs."
      >
        <ul className="intro-anchors">
          {productCategories.map((category) => (
            <li key={category.id}>
              <a href={`#${category.id}`}>
                <span className="mono">{category.index}</span> {category.label}
              </a>
            </li>
          ))}
        </ul>
      </PageIntro>

      <ProductionLine />

      <div className="range-sections">
        {productCategories.map((category, i) => {
          const items = getProductsInCategory(category.id);
          return (
            <section
              key={category.id}
              id={category.id}
              className={`range-section section-space${i % 2 ? " is-reversed" : ""}`}
              aria-labelledby={`${category.id}-title`}
            >
              <div className="container-wide range-section-inner">
                <Reveal className="range-section-art range-section-art-3d crop-marks">
                  <span className="range-section-index" aria-hidden="true">
                    {category.index}
                  </span>
                  <span className="range-section-giant" aria-hidden="true">
                    {category.label}
                  </span>
                  <RangeObject3D
                    category={category.id}
                    product={items.at(-1) ?? null}
                    className="range-section-object"
                    label={`${category.title} — modèle 3D`}
                    poster={
                      <ProductArtwork
                        category={category.id}
                        product={items.at(-1)}
                        variant="full"
                      />
                    }
                  />
                  <span className="range-section-photo">
                    <Photo
                      photo={rangePhotos[category.id].main}
                      ratio="4 / 3"
                      contain={Boolean(rangePhotos[category.id].contain)}
                    />
                  </span>
                </Reveal>
                <Reveal className="range-section-copy" delay={0.08}>
                  <SectionCounter
                    index={i + 1}
                    total={productCategories.length}
                    label={`Gamme · ${category.application}`}
                  />
                  <h2 id={`${category.id}-title`} className="range-section-title">
                    <MaskLines>
                      <span>{category.title}</span>
                    </MaskLines>
                  </h2>
                  <p className="lead">{category.description}</p>
                  <dl className="range-facts">
                    <div>
                      <dt className="micro-label">Usage</dt>
                      <dd>{category.uses.join(" · ")}</dd>
                    </div>
                    <div>
                      <dt className="micro-label">Références</dt>
                      <dd className="tabular-nums">{items.length}</dd>
                    </div>
                  </dl>
                  <ul className="format-chips" aria-label={`Formats ${category.label}`}>
                    {items.map((product) => (
                      <li key={product.slug}>
                        <Link
                          to="/production/$categorie"
                          params={{ categorie: category.id }}
                          hash={product.slug}
                          className="chip tabular-nums"
                        >
                          {product.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/production/$categorie"
                    params={{ categorie: category.id }}
                    className="btn"
                  >
                    Voir la fiche technique <ArrowRight className="arrow" aria-hidden="true" />
                  </Link>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>

      <CatalogueBand />
      <CtaBand />
    </>
  );
}
