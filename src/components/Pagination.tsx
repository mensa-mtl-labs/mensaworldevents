import { usePortal } from "../app/Portal";
import { useText } from "../i18n/useText";
import { pageSizes, defaultPageSize } from "../navigation/paths";

export function usePagination<T>(items: T[]) {
  const { f, change, go, view } = usePortal();
  const { t } = useText();
  const size = Number(f.perPage ?? defaultPageSize);
  const pages = Math.ceil(items.length / size);
  const current = Math.max(1, Math.min(pages, Number(f.page ?? 1)));
  const start = (current - 1) * size;
  const sizePicker = (
    <label className="pageSize">
      {t("perPage")}
      <select
        name="perPage"
        value={size}
        onChange={(e) =>
          change({
            perPage:
              Number(e.target.value) === defaultPageSize
                ? undefined
                : e.target.value,
            page: undefined,
          })
        }
      >
        {pageSizes.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
  function select(index: number) {
    const patch = { page: index === 1 ? undefined : String(index) };
    if (view !== "map") return go(view, patch);
    change(patch);
    requestAnimationFrame(() =>
      document
        .querySelector(".atlas .sectionTitle")
        ?.scrollIntoView({ block: "start" }),
    );
  }
  const pagination = pages > 1 && (
    <div
      className="pagination toolbar"
      role="navigation"
      aria-label={t("pages")}
    >
      {Array.from({ length: pages }, (_, i) => (
        <button
          key={i}
          aria-current={current === i + 1 ? "page" : undefined}
          onClick={() => select(i + 1)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
  return { visible: items.slice(start, start + size), sizePicker, pagination };
}
