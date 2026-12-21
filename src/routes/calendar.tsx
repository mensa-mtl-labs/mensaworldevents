import { createFileRoute } from "@tanstack/react-router";
import { usePortal } from "../Portal";
import { Calendar } from "../Calendar";
export const Route = createFileRoute("/calendar")({ component: Page });
function Page() {
  const p = usePortal();
  return p.layout(
    p.listing(
      <Calendar
        items={p.results}
        zone={p.zone}
        state={p.f}
        update={p.change}
        open={p.open}
      />,
    ),
  );
}
