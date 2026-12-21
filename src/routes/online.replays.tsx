import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "../CatalogPage";
export const Route = createFileRoute("/online/replays")({ component: Page });
function Page() {
  return <Catalog />;
}
