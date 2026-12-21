import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "../pages/CatalogPage";

export const Route = createFileRoute("/countries/$slug")({
  component: CatalogPage,
});
