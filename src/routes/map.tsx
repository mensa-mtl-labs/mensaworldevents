import { createFileRoute } from "@tanstack/react-router";
import { usePortal } from "../Portal";
import { Atlas } from "../Atlas";
import { cities } from "../catalog";
export const Route = createFileRoute("/map")({ component: Page });
function Page() {
  const p = usePortal();
  return p.layout(
    p.listing(
      <Atlas
        items={p.results}
        renderEvents={(group) => p.cards(group, false)}
        showOnline={() => p.go("online")}
        center={p.gps || cities.find((c) => c.key === p.f.center)}
        radius={Number(p.f.radius || 50)}
        locate={p.locate}
        state={p.f}
        update={(patch) => p.change(patch, true)}
      />,
    ),
  );
}
