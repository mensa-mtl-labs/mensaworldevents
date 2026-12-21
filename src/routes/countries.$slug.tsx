import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "../CatalogPage";
export const Route = createFileRoute("/countries/$slug")({ component: Page });
function Page() {
  return <Catalog />;
}
