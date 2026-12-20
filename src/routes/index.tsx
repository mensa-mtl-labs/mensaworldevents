import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import Portal from "../Portal";
import { parseFilters } from "../catalog";
export const Route = createFileRoute("/")({
  validateSearch: parseFilters,
  component: () => (
    <ClientOnly fallback={<p>Mensa World Events…</p>}>
      <Portal />
    </ClientOnly>
  ),
});
