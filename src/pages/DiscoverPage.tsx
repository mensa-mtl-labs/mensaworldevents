import { usePortal } from "../app/Portal";
import { useText } from "../i18n/useText";
import { useState } from "react";
import { places, categories, type EventItem } from "../catalog/catalog";
import { countries, categorySlugs } from "../navigation/paths";
import { ArrowRight } from "lucide-react";
import { CatalogResults } from "./CatalogPage";
import { EventShelf } from "../components/EventShelf";

export function DiscoverPage() {
  const {
    active,
    layout,
    card,
    featured,
    online,
    replays,
    go,
    visit,
    directory,
    allOrg,
    forOrg,
    openPage,
  } = usePortal();
  const { org, t, country } = useText();
  const [countryTab, toggleTab] = useState(true);
  if (active) return layout(<CatalogResults />);
  const section = (title: string, data: EventItem[], click: () => void) =>
    data.length > 0 && (
      <EventShelf title={t(title)} seeAll={click}>
        {data.map(card)}
      </EventShelf>
    );
  const explore = (
    <section>
      <div className="sectionTitle">
        <h2>{t("exploreTheWorld")}</h2>
        <button onClick={directory}>
          {t("directory")}
          <ArrowRight />
        </button>
      </div>
      <div className="toolbar">
        <button aria-pressed={countryTab} onClick={() => toggleTab(true)}>
          {t("countries")}
        </button>
        <button aria-pressed={!countryTab} onClick={() => toggleTab(false)}>
          {t("organizations")}
        </button>
      </div>
      <div className="chips">
        {(countryTab
          ? places.map((p) => p.code)
          : allOrg.filter((o) => forOrg(o).length)
        ).map((id) => (
          <button
            key={id}
            onClick={() =>
              countryTab
                ? visit("/countries/" + countries[id])
                : openPage({ profile: id })
            }
          >
            {countryTab ? country(id) : org(id)}
          </button>
        ))}
      </div>
    </section>
  );
  return layout(
    <>
      {section("majorGatherings", featured, () =>
        go("results", { collection: "major-gatherings" }),
      )}
      {section("comingUpOnline", online, () => go("online"))}
      {section("latestReplays", replays, () =>
        go("online", { archive: "replay" }),
      )}
      {explore}
      <section>
        <h2>{t("browseByCategory")}</h2>
        <div className="chips">
          {categories.map((s, i) => (
            <button
              key={i}
              onClick={() => visit("/categories/" + categorySlugs[i])}
            >
              {t(s)}
            </button>
          ))}
        </div>
      </section>
    </>,
  );
}
