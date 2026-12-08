import { createFileRoute } from "@tanstack/react-router";

import { PageIntro } from "@/components/page-sections";
import { ProductCard } from "@/components/product-card";
import { products } from "@/data/products";

export const Route = createFileRoute("/produits/")({
  head: () => ({
    meta: [
      { title: "Produits préfabriqués en béton — Daoud Building" },
      { name: "description", content: "Consultez les références Daoud Building : agglos, hourdis, bordures et pavés béton avec dimensions et caractéristiques." },
      { property: "og:title", content: "Produits préfabriqués en béton — Daoud Building" },
      { property: "og:description", content: "Onze références en quatre gammes, avec leurs dimensions et caractéristiques." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductListPage,
});

function ProductListPage() {
  return (
    <>
      <PageIntro eyebrow="Catalogue produits" title="Des références clairement documentées." description="Agglos, hourdis, bordures et pavés : consultez les formats et caractéristiques disponibles." index="02" />
      <section className="section-space container-wide">
        <div className="product-grid">{products.map((product, index) => <ProductCard key={product.slug} product={product} index={index} />)}</div>
      </section>
    </>
  );
}