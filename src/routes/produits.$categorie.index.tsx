import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { getCategory } from "@/data/products";

// Former range URL → /production/$categorie.
export const Route = createFileRoute("/produits/$categorie/")({
  beforeLoad: ({ params }) => {
    if (!getCategory(params.categorie)) throw notFound();
    throw redirect({
      to: "/production/$categorie",
      params: { categorie: params.categorie },
      statusCode: 301,
    });
  },
});
