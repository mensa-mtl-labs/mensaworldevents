import { usePortal } from "../app/Portal";
import { Calendar } from "../components/Calendar";

export function CalendarPage() {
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
