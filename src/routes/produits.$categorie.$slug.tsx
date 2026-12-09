import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { getProduct } from "@/data/products";

// Product pages were merged into the range technical sheets: /production/$categorie#<slug>.
export const Route = createFileRoute("/produits/$categorie/$slug")({
  beforeLoad: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product || product.category !== params.categorie) throw notFound();
    throw redirect({
      to: "/production/$categorie",
      params: { categorie: product.category },
      hash: product.slug,
      statusCode: 301,
    });
  },
});
