import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "../pages/CatalogPage";

export const Route = createFileRoute("/categories/$slug")({
  component: CatalogPage,
});
