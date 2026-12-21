import { createFileRoute } from "@tanstack/react-router";
import { usePortal } from "../Portal";
import { useText } from "../i18n";
import { useState } from "react";
import { places, categories, type EventItem } from "../catalog";
import { countries, categorySlugs } from "../paths";
import { ArrowRight } from "lucide-react";
import { Catalog } from "../CatalogPage";
import { EventShelf } from "../EventShelf";
export const Route = createFileRoute("/")({ component: Discover });
function Discover() {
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
  if (active) return <Catalog />;
  const section = (title: string, data: EventItem[], click: () => void) =>
    data.length > 0 && (
      <EventShelf title={t(title)} seeAll={click}>
        {data.map(card)}
      </EventShelf>
    );
  const explore = (
    <section>
      <div className="sectionTitle">
        <h2>
          {t("Explorer le monde|Explore the world|探索世界|استكشف العالم")}
        </h2>
        <button onClick={directory}>
          {t("Annuaire|Directory|目录|الدليل")}
          <ArrowRight />
        </button>
      </div>
      <div className="toolbar">
        <button aria-pressed={countryTab} onClick={() => toggleTab(true)}>
          {t("Pays|Countries|国家|البلدان")}
        </button>
        <button aria-pressed={!countryTab} onClick={() => toggleTab(false)}>
          {t("Organisations|Organizations|组织|المنظمات")}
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
      {section(
        "Grands rassemblements|Major gatherings|大型聚会|اللقاءات الكبرى",
        featured,
        () => go("results", { collection: "major-gatherings" }),
      )}
      {section(
        "Prochainement en ligne|Coming up online|线上预告|قريباً عبر الإنترنت",
        online,
        () => go("online"),
      )}
      {section(
        "Derniers replays|Latest replays|最新回放|أحدث التسجيلات",
        replays,
        () => go("online", { archive: "replay" }),
      )}
      {explore}
      <section>
        <h2>
          {t(
            "Explorer par catégorie|Browse by category|按类别探索|استكشف حسب الفئة",
          )}
        </h2>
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
