import { createFileRoute } from "@tanstack/react-router";
import { usePortal } from "../Portal";
import { useText } from "../i18n";
import { places } from "../catalog";
import { continents } from "../i18n";
export const Route = createFileRoute("/organizations/")({
  component: Directory,
});
function Directory() {
  const { layout, f, profile, allOrg, forOrg } = usePortal();
  const { org, t } = useText();
  return layout(
    <>
      {[...continents, "International|International|国际|دولي"].map((c, i) => {
        const ids = allOrg.filter(
          (id) =>
            (places.find((p) => p.code === id)?.continent ?? 6) === i &&
            forOrg(id).length &&
            org(id)
              .toLowerCase()
              .includes(f.q?.toLowerCase() || ""),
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
