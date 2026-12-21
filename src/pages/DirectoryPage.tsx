import { usePagination } from "../components/Pagination";
import { usePortal } from "../app/Portal";
import { useText, continents } from "../i18n/useText";
import { places } from "../catalog/catalog";

export function DirectoryPage() {
  const { layout, profile, matchingOrgs, forOrg } = usePortal();
  const { t } = useText();
  const groups = [...continents, "international"].map((name, i) => ({
    name,
    ids: matchingOrgs.filter(
      (id) =>
        (places.find((p) => p.code === id)?.continent ?? 6) === i &&
        forOrg(id).length,
    ),
  }));
  const { visible, sizePicker, pagination } = usePagination(
    groups.flatMap((g) => g.ids),
  );
  return layout(
    <>
      {sizePicker}
      {groups.map(({ name: c, ids: all }, i) => {
        const ids = all.filter((id) => visible.includes(id));
        return ids.length ? (
          <section key={i}>
            <h2>{t(c)}</h2>
            <div className="chips">{ids.map(profile)}</div>
          </section>
        ) : null;
      })}
      {pagination}
    </>,
  );
}
