import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { PageIntro } from "@/components/page-sections";
import { ProductArtwork } from "@/components/product-artwork";
import { galleryItems } from "@/data/gallery";
import { getCategory, productCategories } from "@/data/products";

export const Route = createFileRoute("/galerie")({
  head: () => ({
    meta: [
      { title: "Galerie produits — Daoud Building" },
      { name: "description", content: "Découvrez les illustrations des gammes agglos, hourdis, bordures et pavés de Daoud Building." },
      { property: "og:title", content: "Galerie produits — Daoud Building" },
      { property: "og:description", content: "Les gammes de produits préfabriqués en béton Daoud Building." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const [filter, setFilter] = useState("tous");
  const visible = filter === "tous" ? galleryItems : galleryItems.filter((item) => item.category === filter);

  return (
    <>
      <PageIntro eyebrow="Galerie" title="Les gammes en images." description="Illustrations techniques des références préfabriquées en béton." index="03" />
      <section className="section-space container-wide">
        <div className="gallery-filters" aria-label="Filtrer la galerie">
          <button type="button" className={filter === "tous" ? "filter-active" : ""} onClick={() => setFilter("tous")}>Tout</button>
          {productCategories.map((category) => <button type="button" key={category.id} className={filter === category.id ? "filter-active" : ""} onClick={() => setFilter(category.id)}>{category.label}</button>)}
        </div>
        <div className="gallery-grid">
          {visible.map((item, index) => {
            const category = getCategory(item.category);
            return <article className={`gallery-tile gallery-tile-${index % 3}`} key={item.id}>
              <div className="gallery-art"><ProductArtwork category={item.category} label={item.title} /></div>
              <div className="gallery-caption"><div><span>{category?.label}</span><h2>{item.title}</h2><p>{item.caption}</p></div><span>{String(index + 1).padStart(2, "0")}</span></div>
            </article>;
          })}
        </div>
      </section>
    </>
  );
}