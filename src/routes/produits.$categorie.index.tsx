import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { PageIntro } from "@/components/page-sections";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { getCategory, getProductsInCategory } from "@/data/products";

export const Route = createFileRoute("/produits/$categorie/")({
  head: ({ params }) => {
    const category = getCategory(params.categorie);
    const title = category ? `${category.title} — Daoud Building` : "Gamme produits — Daoud Building";
    const description = category?.description ?? "Découvrez les gammes de produits Daoud Building.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { categorie: id } = Route.useParams();
  const category = getCategory(id);
  if (!category) throw notFound();
  const categoryProducts = getProductsInCategory(category.id);

  return (
    <>
      <PageIntro eyebrow={`Gamme ${category.index}`} title={category.title} description={category.description} index={category.index} />
      <section className="section-space container-wide">
        <div className="product-grid">{categoryProducts.map((product, index) => <ProductCard key={product.slug} product={product} index={index} />)}</div>
        <div className="section-link-row"><span>Besoin d’une information complémentaire ?</span><Button asChild variant="outline"><Link to="/contact">Demander un devis <ArrowUpRight size={16} /></Link></Button></div>
      </section>
    </>
  );
}