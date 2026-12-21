import { MultiSelect } from "./MultiSelect";
import { TimeZoneSelect } from "./TimeZoneSelect";
import { ExternalLink, SlidersHorizontal, Radio, Play } from "lucide-react";
import { usePortal } from "../app/Portal";
import { categories, prices, weekdays } from "../catalog/catalog";
import { useText } from "../i18n/useText";

export function BrowseFilters() {
  const p = usePortal();
  const { t, language, lang } = useText();
  const { f, change, browseCatalog } = p;
  const online = p.view === "online";
  const replay = online && f.archive === "replay";
  const spoken = [
    ...new Set([
      ...browseCatalog.flatMap((e) => e.langs),
      ...(f.spoken?.split(",") ?? []),
    ]),
  ].sort((a, b) =>
    (language.of(a) || a).localeCompare(language.of(b) || b, lang),
  );
  const topics = [
    ...new Set(browseCatalog.map((e) => String(e.category))),
  ].sort((a, b) => Number(a) - Number(b));
  const selected = f.cat?.split(",") ?? [];
  function toggle(k: string, value: string) {
    const list = f[k]?.split(",") ?? [];
    change({
      [k]:
        (list.includes(value)
          ? list.filter((x) => x !== value)
          : [...list, value]
        ).join(",") || undefined,
    });
  }
  return (
    <>
      <div className="onlineBar">
        <button
          className="moreFilters"
          aria-controls="filters"
          aria-expanded={p.panel === "filters"}
          onClick={() => p.togglePanel("filters")}
        >
          <SlidersHorizontal />
          {t("filters")}
        </button>
        {online && (
          <div className="toolbar">
            <button
              aria-pressed={!replay}
              onClick={() => change({ archive: undefined })}
            >
              <Radio />
              {t("upcoming")}
            </button>
            <button
              aria-pressed={replay}
              onClick={() => change({ archive: "replay" })}
            >
              <Play />
              {t("replays")}
            </button>
          </div>
        )}
        {replay ? (
          <a
            className="tubeLink"
            href="https://mensa-mtl-labs.github.io/mensatubes/"
            target="_blank"
            rel="noopener noreferrer"
          >
            MensaTubes <ExternalLink />
          </a>
        ) : (
          <div className="onlineZone">
            <TimeZoneSelect
              value={p.zone}
              onChange={(zone) => change({ zone })}
            />
          </div>
        )}
      </div>
      <div className="onlineControls">
        <div className="searchbar">{p.query}</div>

        <MultiSelect
          className="languageMenu"
          name="language"
          label={t("language")}
          placeholder={t("allLanguages")}
          options={spoken.map((value) => ({
            value,
            label: language.of(value) || value,
          }))}
          value={f.spoken}
          onChange={(spoken) => change({ spoken })}
        />
        <select
          aria-label={t("price")}
          name="price"
          value={f.price ?? ""}
          onChange={(ev) => change({ price: ev.target.value || undefined })}
        >
          <option value="">{t("anyPrice")}</option>
          {Object.entries(prices).map(([v, label]) => (
            <option key={v} value={v}>
              {t(label)}
            </option>
          ))}
        </select>
        {!replay && (
          <>
            <select
              name="hour"
              aria-label={t("startTime")}
              value={f.hour || ""}
              onChange={(e) => change({ hour: e.target.value || undefined })}
            >
              <option value="">{t("anyStartTime")}</option>
              {["night", "morning", "afternoon", "evening"].map((label, i) => (
                <option key={i} value={i}>
                  {t(label)} · {["00–06", "06–12", "12–18", "18–24"][i]}
                </option>
              ))}
            </select>
            <details className="onlineDates">
              <summary>
                {f.from || f.to
                  ? [f.from || "…", f.to || "…"].join(" – ")
                  : t("allDates")}
              </summary>
              <div>
                {p.dates}
                {p.quickDates()}
              </div>
            </details>
          </>
        )}
      </div>

      <div className="toolbar weekdayBar">
        {!replay &&
          [1, 2, 3, 4, 5, 6, 0].map((i) => (
            <button
              key={i}
              aria-pressed={!!f.days?.split(",").includes(weekdays[i])}
              onClick={() => toggle("days", weekdays[i])}
            >
              {p.chip("days", weekdays[i])}
            </button>
          ))}
      </div>
      <div className="toolbar onlineTopics">
        <button
          aria-pressed={!selected.length}
          onClick={() => change({ cat: undefined })}
        >
          {t("all")}
        </button>
        {[...new Set([...topics, ...selected])].map((c) => (
          <button
            key={c}
            aria-pressed={selected.includes(c)}
            onClick={() => toggle("cat", c)}
          >
            {t(categories[Number(c)])}
          </button>
        ))}
      </div>
    </>
  );
}
