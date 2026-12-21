import { usePortal } from "../app/Portal";
import { useText, continents } from "../i18n/useText";
import { places } from "../catalog/catalog";

export function DirectoryPage() {
  const { layout, profile, matchingOrgs, forOrg } = usePortal();
  const { t } = useText();
  return layout(
    <>
      {[...continents, "International|International|国际|دولي"].map((c, i) => {
        const ids = matchingOrgs.filter(
          (id) =>
            (places.find((p) => p.code === id)?.continent ?? 6) === i &&
            forOrg(id).length,
        );
        return ids.length ? (
          <section key={i}>
            <h2>{t(c)}</h2>
            <div className="chips">{ids.map(profile)}</div>
          </section>
        ) : null;
      })}
    </>,
  );
}
