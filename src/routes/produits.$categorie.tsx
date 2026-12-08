import { Outlet, createFileRoute, notFound } from "@tanstack/react-router";

import { getCategory } from "@/data/products";

export const Route = createFileRoute("/produits/$categorie")({
  beforeLoad: ({ params }) => {
    if (!getCategory(params.categorie)) throw notFound();
  },
  component: () => <Outlet />,
});