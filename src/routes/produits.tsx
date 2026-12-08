import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/produits")({
  component: () => <Outlet />,
});