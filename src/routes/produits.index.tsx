import { createFileRoute, redirect } from "@tanstack/react-router";

// Former catalogue URL, kept for existing links.
export const Route = createFileRoute("/produits/")({
  beforeLoad: () => {
    throw redirect({ to: "/production", statusCode: 301 });
  },
});
