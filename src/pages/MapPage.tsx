import { usePortal } from "../app/Portal";
import { Atlas } from "../components/Atlas";
import { cities } from "../catalog/catalog";

export function MapPage() {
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
