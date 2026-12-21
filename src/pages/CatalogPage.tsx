import { usePagination } from "../components/Pagination";
import type { EventItem } from "../catalog/catalog";
import { usePortal } from "../app/Portal";
import { useText } from "../i18n/useText";
import { archiveYears, publicQuery } from "../navigation/paths";
function ArchivePicker() {
  const { path, visit, f } = usePortal();
  const { t, date } = useText();
  const [year, month, day] = path.split("/").slice(2);
  function select(parts: string[]) {
    visit(
      "/events/" + parts.filter(Boolean).join("/"),
      publicQuery({ ...f, page: undefined }),
    );
  }
  const numbers = (count: number) =>
    Array.from({ length: count }, (_, i) => String(i + 1).padStart(2, "0"));
  return (
    <div className="archivePicker">
      <select
        aria-label={t("year")}
        value={year || ""}
        onChange={(e) => select([e.target.value])}
      >
        <option value="">{t("browseByYear")}</option>
        {archiveYears.map((y) => (
          <option key={y}>{y}</option>
        ))}
      </select>
      {year && (
        <select
          aria-label={t("month")}
          value={month || ""}
          onChange={(e) => select([year, e.target.value])}
        >
          <option value="">{t("allMonths")}</option>
          {numbers(12).map((m) => (
            <option value={m} key={m}>
              {date(Date.UTC(+year, +m - 1, 1), "UTC", { month: "long" })}
            </option>
          ))}
        </select>
      )}
      {month && (
        <select
          aria-label={t("archiveDay")}
          value={day || ""}
          onChange={(e) => select([year, month, e.target.value])}
        >
          <option value="">{t("allDays")}</option>
          {numbers(new Date(Date.UTC(+year, +month, 0)).getUTCDate()).map(
            (d) => (
              <option value={d} key={d}>
                {Number(d)}
              </option>
            ),
          )}
        </select>
      )}
    </div>
  );
}

export function CatalogPage() {
  const p = usePortal();
  if (p.subpage) return p.subpageContent();
  return p.layout(<CatalogResults />);
}
export function CatalogResults({ selection }: { selection?: EventItem[] }) {
  const p = usePortal();
  const { visible, sizePicker, pagination } = usePagination(
    selection ?? p.results,
  );
  if (selection)
    return (
      <>
        {sizePicker}
        {p.cards(visible, false)}
        {pagination}
      </>
    );
  return (
    <>
      {(p.path === "/events" || p.page.period) && <ArchivePicker />}
      {p.listing(
        <>
          {p.cards(visible)}
          {pagination}
        </>,
        sizePicker,
      )}
    </>
  );
}
