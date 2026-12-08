import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { PageIntro } from "@/components/page-sections";
import { ProductArtwork } from "@/components/product-artwork";
import { Button } from "@/components/ui/button";
import { getCategory, getProduct } from "@/data/products";

export const Route = createFileRoute("/produits/$categorie/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product || product.category !== params.categorie) throw notFound();
    return product;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData.name} — Daoud Building` },
      { name: "description", content: `${loaderData.name} : dimensions ${loaderData.dimensions}. Demandez un devis à Daoud Building, à Sidi Bibi.` },
      { property: "og:title", content: `${loaderData.name} — Daoud Building` },
      { property: "og:description", content: `${loaderData.name} : dimensions ${loaderData.dimensions}.` },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const product = Route.useLoaderData();
  const category = getCategory(product.category);
  const [thickness, setThickness] = useState(product.thickness?.[0] ?? "");
  const specs = [
    ["Dimensions", product.dimensions],
    ["Masse", product.mass],
    ["Tolérance", product.tolerance ?? (product.category === "paves" ? undefined : "± 2 mm")],
    ["Épaisseur", product.thickness ? thickness : undefined],
    ["Paroi", product.wall],
    ["Longueur", product.length],
    ["Hauteur", product.height],
    ["Palette", product.pallet],
    ["Conditionnement", product.files],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <>
      <PageIntro eyebrow={category?.title ?? "Produit"} title={product.name} description={category?.application} />
      <section className="section-space container-wide product-detail-layout">
        <div className="product-detail-art"><ProductArtwork category={product.category} label={product.name} /></div>
        <div className="product-detail-copy">
          <p className="eyebrow"><span className="eyebrow-mark" />Fiche technique</p>
          <h2>{product.name}</h2>
          {product.thickness && (
            <div className="thickness-control" aria-label="Choisir l’épaisseur">
              <span>Épaisseur</span>
              {product.thickness.map((value) => (
                <Button key={value} variant={thickness === value ? "default" : "outline"} size="sm" onClick={() => setThickness(value)} aria-pressed={thickness === value}>{value}</Button>
              ))}
            </div>
          )}
          <dl className="spec-list">
            {specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="product-detail-actions">
            <Button asChild><Link to="/contact" search={{ produit: product.slug }}>Demander un devis <ArrowUpRight size={16} /></Link></Button>
            <Link to="/produits/$categorie" params={{ categorie: product.category }} className="back-link"><ArrowLeft size={15} /> Retour à la gamme</Link>
          </div>
        </div>
      </section>
    </>
  );
}