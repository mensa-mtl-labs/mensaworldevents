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
        aria-label={t("Année|Year|年|السنة")}
        value={year || ""}
        onChange={(e) => select([e.target.value])}
      >
        <option value="">
          {t("Parcourir par année|Browse by year|按年浏览|تصفح حسب السنة")}
        </option>
        {archiveYears.map((y) => (
          <option key={y}>{y}</option>
        ))}
      </select>
      {year && (
        <select
          aria-label={t("Mois|Month|月|الشهر")}
          value={month || ""}
          onChange={(e) => select([year, e.target.value])}
        >
          <option value="">
            {t("Tous les mois|All months|所有月份|كل الأشهر")}
          </option>
          {numbers(12).map((m) => (
            <option value={m} key={m}>
              {date(Date.UTC(+year, +m - 1, 1), "UTC", { month: "long" })}
            </option>
          ))}
        </select>
      )}
      {month && (
        <select
          aria-label={t("Jour|Day|日|اليوم")}
          value={day || ""}
          onChange={(e) => select([year, month, e.target.value])}
        >
          <option value="">
            {t("Tous les jours|All days|所有日期|كل الأيام")}
          </option>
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
const pageSize = 24;
export function CatalogPage() {
  const p = usePortal();
  if (p.subpage) return p.subpageContent();
  return p.layout(<CatalogResults />);
}
export function CatalogResults() {
  const p = usePortal();
  const { t } = useText();
  const pages = Math.ceil(p.results.length / pageSize);
  const current = Math.min(pages, Number(p.f.page || 1));
  const start = (current - 1) * pageSize;
  return (
    <>
      {(p.path === "/events" || p.page.period) && <ArchivePicker />}
      {p.listing(
        <>
          {p.cards(p.results.slice(start, start + pageSize))}
          {pages > 1 && (
            <div
              className="pagination toolbar"
              role="navigation"
              aria-label={t("Pages|Pages|页码|الصفحات")}
            >
              {Array.from({ length: pages }, (_, i) => (
                <button
                  key={i}
                  aria-current={current === i + 1 ? "page" : undefined}
                  onClick={() =>
                    p.go(p.view, { page: i ? String(i + 1) : undefined })
                  }
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>,
      )}
    </>
  );
}
