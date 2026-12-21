import { MultiSelect } from "../components/MultiSelect";
import { locales, translate } from "../i18n/messages";
import { BrowseFilters } from "../components/BrowseFilters";
import { suggestions } from "../catalog/discovery";
import { resolveZone } from "../i18n/timeZones";
import { TimeZoneSelect } from "../components/TimeZoneSelect";
import { SearchBox } from "../components/SearchBox";
import { statuses, bookings } from "../i18n/programLabels";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Outlet, Link } from "@tanstack/react-router";
import {
  Building2,
  Sun,
  Moon,
  LogOut,
  Search,
  SlidersHorizontal,
  MapPin,
  CalendarDays,
  Clock3,
  Radio,
  ArrowRight,
  ChevronRight,
  Monitor,
  Compass,
  Map as MapIcon,
  LayoutGrid,
  List,
  X,
  Share2,
  Copy,
  ExternalLink,
  Play,
  Languages,
  ArrowLeft,
  Check,
} from "lucide-react";
import {
  prices,
  weekdays,
  places,
  cities,
  majorGatherings,
  events,
  categories,
  visible,
  matches,
  search,
  catalog,
  day,
  languages,
  dateKey,
  type EventItem,
  type Filters,
} from "../catalog/catalog";
import { Locale, useText, continents, formats } from "../i18n/useText";
import { Globe } from "../components/Atlas";
import { usePortalLocation } from "../navigation/usePortalLocation";
import {
  routes,
  organizations,
  eventPath,
  overlaps,
} from "../navigation/paths";

const nav = ["discover", formats[1], "inPerson", "calendar", "organizations"];
const views = ["home", "online", "map", "calendar", "directory"];
const icons = [Compass, Monitor, MapIcon, CalendarDays, Building2];
const keys = [
  "price",
  "days",
  "collection",
  "q",
  "from",
  "to",
  "country",
  "continent",
  "format",
  "org",
  "cat",
  "tag",
  "duration",
  "hour",
  "spoken",
  "center",
  "radius",
  "archive",
  "zone",
];
const allOrg = Object.keys(organizations);
const poster = (photo: EventItem["photo"]) => ({
  backgroundImage:
    "url(" + import.meta.env.BASE_URL + "activities/" + photo + ")",
  backgroundSize: "cover",
  backgroundPosition: "center",
});
function Brand() {
  return (
    <span className="brand">
      <img alt="" src={import.meta.env.BASE_URL + "globe.svg"} />
      <span>
        <b>Mensa</b> World Events
      </span>
    </span>
  );
}
export default function Portal() {
  const [lang, setLang] = useState("en");
  const [theme, setTheme] = useState("");
  useEffect(() => {
    document.documentElement.dir = locales[lang].direction;
    document.documentElement.lang = locales[lang].tag;
    const color = matchMedia("(prefers-color-scheme: dark)");
    const sync = () =>
      (document.documentElement.dataset.theme =
        theme || (color.matches ? "dark" : "light"));
    sync();
    color.addEventListener("change", sync);
    return () => color.removeEventListener("change", sync);
  }, [lang, theme]);
  return (
    <Locale.Provider value={lang}>
      <Shell
        languageMenu={
          <div className="prefs">
            <label>
              <Languages aria-hidden="true" />
              <select
                aria-label={translate(lang, "language")}
                value={lang}
                onChange={(e) => setLang(e.target.value)}
              >
                {languages.map((l) => (
                  <option key={l} value={l}>
                    {locales[l].name}
                  </option>
                ))}
              </select>
            </label>
            <button
              title={translate(lang, theme || "auto")}
              aria-label={translate(lang, "theme")}
              onClick={() =>
                setTheme(
                  (
                    theme
                      ? theme === "dark"
                      : matchMedia("(prefers-color-scheme: dark)").matches
                  )
                    ? "light"
                    : "dark",
                )
              }
            >
              <Sun className="sun" />
              <Moon className="moon" />
            </button>
          </div>
        }
      />
    </Locale.Provider>
  );
}
const PortalContext = createContext<ReturnType<typeof useModel> | null>(null);
export function usePortal() {
  return useContext(PortalContext)!;
}
function Shell({ languageMenu }: { languageMenu: ReactNode }) {
  const model = useModel(languageMenu);
  return (
    <PortalContext.Provider value={model}>
      {model.header}
      {model.allowed && <Outlet />}
      {model.session && model.footer}
    </PortalContext.Provider>
  );
}
function useModel(languageMenu: ReactNode) {
  const { t, org, country, lang, info, date, period, language } = useText();
  const [session, signin] = useState(sessionStorage.getItem("demo") || "");
  const { f, change, visit, page, path, detailState } =
    usePortalLocation(session);
  const { view } = page;
  const isOnline = view === "online";
  const browse =
    isOnline || view === "map" || view === "results" || view === "calendar";
  const allowed = !!session === (view !== "login");
  const [panel, show] = useState(""),
    [copied, copy] = useState(false);
  const [gps, loc] = useState<{ x: number; y: number }>(),
    [denied, deny] = useState(false);
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const handle = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(handle);
  }, []);

  const zone = resolveZone(f.zone);
  const reset = Object.fromEntries(
    [...keys, "sort", "list", "page", "marker"].map((k) => [k, undefined]),
  );
  const scroll = () => window.scrollTo(0, 0);
  const go = (v: string, patch: Filters = {}) => {
    change(patch, false, v === view && v !== "home" ? path : routes[v]);
    show("");
    scroll();
  };
  const active =
    keys.some((k) => f[k] && !(isOnline && k === "archive")) ||
    (!isOnline && !!gps);
  const upcoming = events
    .filter((e) => e.end > now)
    .sort((a, b) => a.start - b.start);
  const replays = events
    .filter((e) => e.video && e.end <= now)
    .sort((a, b) => b.videoDate - a.videoDate);
  const base =
    f.archive === "replay"
      ? replays
      : f.archive === "past"
        ? events.filter((e) => e.end <= now && visible(e, now)).reverse()
        : upcoming;
  const source =
    page.period && !f.archive
      ? events.filter((e) => visible(e, now)).sort((a, b) => a.start - b.start)
      : base;
  const criteria = { ...f, q: undefined };
  const catalogItems = (f.collection ? majorGatherings(source) : source)
    .filter((e) => view !== "map" || e.format !== 1)
    .filter((e) => !page.period || overlaps(e, page.period))
    .filter(
      (e) => view !== "online" || f.archive === "replay" || e.format !== 0,
    );
  const candidates = catalogItems.filter((e) =>
    matches(e, criteria, zone, isOnline ? undefined : gps),
  );
  const found = search.find(
    f.q ?? "",
    view === "directory" ? upcoming : candidates,
  );
  const items = found.events;
  const online = items.filter((e) => e.format !== 0);
  const featured = majorGatherings(items);
  const candidate = page.id ? catalog.event(page.id) : undefined;
  const event = candidate && visible(candidate, now) ? candidate : undefined;
  const organization = allOrg.find((o) => o === page.profile);
  const forOrg = (id: string) =>
    upcoming.filter((e) => e.org === id || e.co === id);
  const url = (id: string) => catalog.organization(id)?.site;
  const subpage =
    view === "event" || view === "organization" || view === "missing";
  const openPage = ({ profile }: { profile: string }) => {
    show("");
    visit("/organizations/" + organizations[profile], {}, false, true);
  };
  const open = (e: EventItem) => {
    show("");
    visit(eventPath(e), {}, false, true);
  };
  const back = () => {
    if (window.history.state?.portalReturn) window.history.back();
    else go(organization ? "directory" : "results");
  };
  const shareUrl = useRef<HTMLInputElement>(null);
  useEffect(() => {
    show("");
    if (session && subpage) {
      document
        .querySelector<HTMLElement>(".pageTitle")
        ?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [page.id, page.profile, session]);
  function togglePanel(name: string) {
    const next = panel === name ? "" : name;
    show(next);
    if (next)
      requestAnimationFrame(() => {
        const target = document.getElementById(next);
        target?.scrollIntoView({ block: "nearest" });
        target?.focus({ preventScroll: true });
      });
  }
  const clear = () => {
    loc(undefined);
    deny(false);
    go(view, isOnline ? { ...reset, archive: f.archive } : reset);
  };
  const locate = () => {
    if (!navigator.geolocation) {
      deny(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        loc({ x: p.coords.longitude, y: p.coords.latitude });
        deny(false);
        change({ center: undefined, radius: f.radius || "50" });
      },
      () => deny(true),
    );
  };
  const home = () => {
    loc(undefined);
    go("home", reset);
  };
  const viewTitle = (v: string) => t(nav[views.indexOf(v)] || "results");
  const testNotice = t("demoSampleData");
  const switcher = (
    <div className="switch">
      <button
        aria-label={t("grid")}
        aria-pressed={!f.list}
        onClick={() => change({ list: undefined })}
      >
        <LayoutGrid />
      </button>
      <button
        aria-label={t("list")}
        aria-pressed={!!f.list}
        onClick={() => change({ list: "yes" })}
      >
        <List />
      </button>
    </div>
  );
  const header = (
    <header>
      <div className="wrap">
        <button onClick={home}>
          <Brand />
        </button>
        {session && (
          <nav>
            {views.map((v, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={v}
                  data-view={v}
                  title={t(nav[i])}
                  aria-label={t(nav[i])}
                  aria-pressed={view === v}
                  onClick={() =>
                    go(
                      v,
                      view === "online" &&
                        v !== "online" &&
                        f.archive === "replay"
                        ? { archive: undefined }
                        : {},
                    )
                  }
                >
                  <Icon />
                  <span>{t(nav[i])}</span>
                </button>
              );
            })}
          </nav>
        )}
        <div className="tools">
          {session && (
            <button
              aria-label={t("search")}
              onClick={() => {
                if (subpage || view === "directory") go("results");
                requestAnimationFrame(() => {
                  const input =
                    document.querySelector<HTMLInputElement>(
                      ".searchbar input",
                    );
                  input?.focus();
                  input?.scrollIntoView({ block: "center" });
                });
              }}
            >
              <Search />
            </button>
          )}
          {languageMenu}
          {session && (
            <button
              aria-label={t("logOut")}
              onClick={() => {
                sessionStorage.removeItem("demo");
                signin("");
                loc(undefined);
                show("");
              }}
            >
              <LogOut />
            </button>
          )}
        </div>
      </div>
    </header>
  );
  const quickDates = () => {
    const today = Date.parse(dateKey(now, zone).slice(0, 10)),
      weekday = new Date(today).getUTCDay();
    const saturday = weekday === 0 ? -1 : 6 - weekday;
    const end = new Date(today);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
    const options: [string, number, number][] = [
      ["today", 0, 0],
      ["tomorrow", 1, 1],
      ["thisWeekend", saturday, saturday + 1],
      ["7Days", 0, 6],
      ["30Days", 0, 29],
      [
        "thisMonth",
        1 - new Date(today).getUTCDate(),
        (end.getTime() - today) / day,
      ],
    ];
    const stamp = (n: number) =>
      new Date(today + n * day).toISOString().slice(0, 10);
    return (
      <div className="chips quick">
        {options.map(([label, a, b]) => (
          <button
            key={label}
            onClick={() => change({ from: stamp(a), to: stamp(b) }, true)}
          >
            {t(label)}
          </button>
        ))}
      </div>
    );
  };
  const chip = (k: string, v = f[k]!): string => {
    if (v.includes(","))
      return v
        .split(",")
        .map((value) => chip(k, value))
        .join(", ");
    const values: Record<string, string[]> = {
      cat: categories,
      format: formats,
      continent: continents,
      hour: ["00–06", "06–12", "12–18", "18–24"],
    };
    if (values[k])
      return v
        .split(",")
        .map((i) => t(values[k][Number(i)] || ""))
        .join(", ");
    if (k === "country" || k === "center")
      return k === "country"
        ? country(v)
        : cities.find((p) => p.key === v)?.city || v;
    if (k === "collection") return t("majorGatherings");
    if (k === "price") return t(prices[v as keyof typeof prices]);
    if (k === "days")
      return date(Date.UTC(2023, 0, 1 + weekdays.indexOf(v)), "UTC", {
        weekday: "short",
      });
    if (k === "spoken") return language.of(v) || v;
    if (k === "tag") return v === "Mensa" ? v : t(v.toLowerCase());
    if (k === "org") return org(v);
    if (k === "duration") return v === "short" ? "< 24 h" : "≥ 24 h";
    if (k === "radius") return v + " km";
    if (k === "archive") return t(v === "past" ? "past" : "replays");
    return v;
  };
  const zoneControl = (
    <div className="filterChoice">
      <span>{t("timeZone")}</span>
      <TimeZoneSelect
        value={zone}
        onChange={(zone) => change({ zone }, true)}
      />
    </div>
  );
  const choice = (
    key: string,
    label: string,
    options: string[],
    vals?: string[],
  ) => (
    <div className="filterChoice">
      {["country", "spoken", "format", "cat"].includes(key) ? (
        <>
          <span>{t(label)}</span>
          <MultiSelect
            name={key}
            groupBy={
              key === "country"
                ? (code) =>
                    t(
                      continents[
                        places.find((p) => p.code === code)!.continent
                      ],
                    )
                : undefined
            }
            label={t(label)}
            options={options
              .map((v, i) => ({
                label: t(v),
                value: vals?.[i] ?? String(i),
              }))
              .sort((a, b) => a.label.localeCompare(b.label, lang))}
            value={f[key]}
            placeholder={key === "country" ? t("allCountries") : undefined}
            onChange={(value) => {
              if (key === "country") loc(undefined);
              change({ [key]: value }, true);
            }}
          />
        </>
      ) : (
        <label>
          {t(label)}
          <select
            name={key}
            value={f[key] ?? ""}
            onChange={(e) => {
              if (key === "center") loc(undefined);
              change({ [key]: e.target.value || undefined }, true);
            }}
          >
            <option value="">
              {key === "archive" ? t("upcoming") : t("all")}
            </option>
            {options.map((v, i) => (
              <option key={i} value={vals ? vals[i] : String(i)}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
  const query = (
    <SearchBox
      value={f.q ?? ""}
      results={found}
      online={isOnline}
      directory={view === "directory"}
      onChange={(q) => change({ q: q || undefined }, true)}
      onEvent={open}
      onOrganization={(profile) => openPage({ profile })}
      onLocation={(country, center) => {
        loc(undefined);
        go(view === "home" ? "results" : view, {
          q: undefined,
          country,
          center,
          radius: center ? (f.radius ?? "50") : undefined,
        });
      }}
    />
  );
  const dates = (
    <>
      {["from", "to"].map((k, i) => (
        <label key={k}>
          {t(i ? "until" : "from")}
          <input
            type="date"
            value={f[k] || ""}
            onChange={(e) => change({ [k]: e.target.value || undefined }, true)}
          />
        </label>
      ))}
    </>
  );
  const apply = () => go(view === "home" ? "results" : view);
  const searchBar = (
    <form
      className="searchbar"
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      {query}
      <button
        type="button"
        aria-expanded={panel === "dates"}
        aria-controls="dates"
        onClick={() => togglePanel("dates")}
      >
        <CalendarDays />
        {f.from && f.to
          ? new Intl.DateTimeFormat(lang, {
              timeZone: "UTC",
              day: "numeric",
              month: "short",
              year: "numeric",
            }).formatRange(Date.parse(f.from), Date.parse(f.to))
          : f.from || f.to || t("anyDate")}
      </button>
      <button
        type="button"
        aria-expanded={panel === "filters"}
        aria-controls="filters"
        onClick={() => togglePanel("filters")}
      >
        <SlidersHorizontal />
        {t("filters")}
      </button>
      <button className="primary">
        {t("submitSearch")}
        <ArrowRight />
      </button>
    </form>
  );
  const shareButton = (
    <button
      className="shareToggle"
      aria-expanded={panel === "share"}
      aria-controls="share"
      aria-label={t("share")}
      onClick={() => {
        copy(false);
        togglePanel("share");
      }}
    >
      <Share2 />
      {t("share")}
    </button>
  );
  const renderCard = (e: EventItem, list: boolean) => {
    const tz =
      (browse && !e.video && !e.allDay) || e.format === 1 ? zone : e.zone;
    const Icon = e.video ? Play : [MapPin, Monitor, Radio][e.format];
    const format = e.video ? t("replay") : t(formats[e.format]);
    const time = new Intl.DateTimeFormat(lang, {
      timeZone: tz,
      hour: "numeric",
      minute: "2-digit",
    });
    const range = period(e, tz);
    const sameDay =
      dateKey(e.start, tz).slice(0, 10) === dateKey(e.end, tz).slice(0, 10);
    const schedule =
      e.video || e.allDay
        ? range
        : sameDay
          ? time.formatRange(e.start, e.end)
          : range + " · " + time.format(e.start);
    const content = info(e);
    const badges = (
      <>
        <em>{t(prices[e.price ?? "unknown"])}</em>
        {e.org === "FB" && <em>{t("sampleTrip")}</em>}
        {e.program && e.end > now && (
          <em>
            {t(
              e.program.status === "confirmed"
                ? bookings[e.program.booking]
                : statuses[e.program.status],
            )}
          </em>
        )}
        {e.registration && e.end > now && <em>{t("registrationRequired")}</em>}
      </>
    );
    const heading = (
      <b
        dir="auto"
        lang={e.texts[lang] ? lang : e.texts.en ? "en" : e.original}
      >
        {content.title}
      </b>
    );
    const spoken = (
      <span>
        <Languages />
        {e.langs.length
          ? e.langs.map((l) => language.of(l)).join(" · ")
          : t("languagesToBeConfirmed")}
      </span>
    );
    return (
      <Link
        className="eventCard"
        key={e.id}
        to={eventPath(e) + "/"}
        state={(prev) => ({ ...prev, ...detailState })}
      >
        <div className="photo" style={poster(e.photo)}>
          <time
            className="cardDate"
            dateTime={dateKey(e.start, tz).slice(0, 10)}
          >
            <strong>{date(e.start, tz, { day: "numeric" })}</strong>
            {date(e.start, tz, { month: "short" })}
          </time>
          <span className="cardFormat">
            <Icon />
            {format}
          </span>
        </div>
        <div className="cardInfo">
          {list ? (
            <>
              <div className="rowIdentity">
                <small>
                  <bdi>{org(e.org)}</bdi>
                </small>
                {heading}
                <span className="rowFormat">
                  <Icon />
                  <span>
                    {format}
                    {e.format !== 1 && e.place && (
                      <>
                        {" "}
                        ·{" "}
                        <bdi>
                          {e.locationKind !== "country" && e.place.city + ", "}
                          {country(e.place.code)}
                        </bdi>
                      </>
                    )}
                  </span>
                </span>
              </div>
              <div className="rowSchedule">
                <time dateTime={dateKey(e.start, tz).slice(0, 10)}>
                  <CalendarDays />
                  <bdi>{range}</bdi>
                </time>
                {!e.video && !e.allDay && (
                  <span>
                    <Clock3 />
                    <bdi>
                      {sameDay
                        ? schedule
                        : time.format(e.start) + " – " + time.format(e.end)}
                      {!isOnline && e.format === 1
                        ? " · " + tz.replaceAll("_", " ")
                        : ""}
                    </bdi>
                  </span>
                )}
              </div>
              <div className="rowAccess">
                {spoken}
                <small>{badges}</small>
              </div>
            </>
          ) : (
            <>
              <small>
                <bdi>{org(e.org)}</bdi>
                {badges}
              </small>
              {heading}
              {e.format !== 1 && e.place && (
                <span>
                  <MapPin />
                  <bdi>
                    {e.locationKind !== "country" && e.place.city + ", "}
                    {country(e.place.code)}
                  </bdi>
                </span>
              )}

              <span>
                <Clock3 />
                <bdi>
                  {schedule}
                  {!isOnline && e.format === 1 && !e.video
                    ? " · " + tz.replaceAll("_", " ")
                    : ""}
                </bdi>
              </span>

              {spoken}
            </>
          )}
        </div>
      </Link>
    );
  };
  const card = (e: EventItem) => renderCard(e, false);
  const cards = (data: EventItem[], list = !!f.list) => (
    <div className={list ? "cards rows" : "cards"}>
      {data.map((e) => renderCard(e, list))}
    </div>
  );
  const alternatives =
    !items.length && (browse || view === "home")
      ? suggestions(catalogItems, f, zone, isOnline ? undefined : gps)
      : [];

  const empty = (
    <div className="empty">
      <p>{t("noMatchingEvents")}</p>
      <div className="toolbar relax">
        {alternatives.map(({ patch, active, count }) => (
          <button key={active[0]} onClick={() => change(patch)}>
            {t("remove")} {active.map((k) => chip(k)).join(" – ")} ({count})
          </button>
        ))}
      </div>
      {!browse && (
        <button className="primary" onClick={clear}>
          {t("reset")}
        </button>
      )}
    </div>
  );
  const directory = () => go("directory");
  const results = f.sort
    ? [...items].sort(
        (a, b) => (a.start - b.start) * (f.sort === "latest" ? -1 : 1),
      )
    : items;
  const filters = (
    <div id={panel} tabIndex={-1} className="filterPanel">
      <div className="sectionTitle">
        <h2>{t(panel === "dates" ? "dateRange" : "filters")}</h2>
        <button className="dismiss" onClick={() => show("")}>
          <X />
          {t("close")}
        </button>
      </div>
      {!browse && quickDates()}
      <div className="fields">
        {!browse && dates}
        {panel === "filters" && (
          <>
            {!isOnline && (
              <>
                {view !== "map" &&
                  choice(
                    "country",
                    "country",
                    places.map((p) => country(p.code)),
                    places.map((p) => p.code),
                  )}
                {choice("continent", "continent", continents)}
                {choice(
                  "center",
                  "near",
                  cities.map((p) => p.city),
                  cities.map((p) => p.key),
                )}
                {choice(
                  "radius",
                  "radius",
                  ["10 km", "25 km", "50 km", "100 km", "250 km"],
                  ["10", "25", "50", "100", "250"],
                )}
              </>
            )}
            {!isOnline && view !== "map" && choice("format", "format", formats)}
            {!browse && choice("cat", "category", categories)}
            {choice("org", "organization", allOrg.map(org), allOrg)}
            {!browse &&
              choice(
                "spoken",
                "language",
                [...new Set(events.flatMap((e) => e.langs))].map(
                  (l) => language.of(l) || l,
                ),
                [...new Set(events.flatMap((e) => e.langs))],
              )}
            {choice(
              "tag",
              "tags",
              ["science", "chess", "photo", "Mensa"],
              ["Science", "Chess", "Photo", "Mensa"],
            )}
            {choice(
              "duration",
              "duration",
              ["< 24 h", "≥ 24 h"],
              ["short", "long"],
            )}
            {!browse && (
              <>
                {choice("hour", "timeSlot", [
                  "00–06",
                  "06–12",
                  "12–18",
                  "18–24",
                ])}
                {zoneControl}
              </>
            )}
            {!isOnline && (
              <>
                {choice(
                  "archive",
                  "archive",
                  ["past", "replays"],
                  ["past", "replay"],
                )}
                <button onClick={locate}>
                  <MapPin />
                  {gps ? "✓ " : ""}
                  {t("nearMe")}
                </button>
              </>
            )}
          </>
        )}
      </div>
      {!isOnline && denied && <p>{t("locationUnavailableChooseACity")}</p>}
      <div className="toolbar">
        <button onClick={clear}>{t("reset")}</button>
        <button className="primary" onClick={apply}>
          {t("showResults")} ({results.length})
        </button>
      </div>
    </div>
  );

  const profile = (id: string) => (
    <Link
      className="org"
      key={id}
      to={"/organizations/" + organizations[id] + "/"}
      state={(prev) => ({ ...prev, ...detailState })}
    >
      <span>{id}</span>
      {org(id)}
      {view === "directory" && " · " + forOrg(id).length}
      <ChevronRight />
    </Link>
  );
  const link = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <ExternalLink />
    </a>
  );
  const shared = new URL(window.location.href);
  if (gps) shared.searchParams.delete("radius");
  const idLink = shared.toString();
  const share = (
    <div id="share" tabIndex={-1} className="sharePanel">
      <input
        ref={shareUrl}
        aria-label="URL"
        value={idLink}
        readOnly
        onFocus={(e) => e.target.select()}
      />

      <div className="toolbar">
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(idLink);
              copy(true);
            } catch {
              shareUrl.current?.select();
            }
          }}
        >
          {copied ? <Check /> : <Copy />}
          {t("copy")}
        </button>
        {link("https://wa.me/?text=" + encodeURIComponent(idLink), "WhatsApp")}
        {link(
          "https://t.me/share/url?url=" + encodeURIComponent(idLink),
          "Telegram",
        )}
      </div>
    </div>
  );
  const dir = view === "directory";
  const pathParts = path.split("/").filter(Boolean);
  const archiveParts = pathParts.slice(1, event ? -1 : undefined);
  const crumbLabels = archiveParts.map((x, i) =>
    i === 1
      ? date(Date.UTC(2020, Number(x) - 1, 1), "UTC", { month: "long" })
      : String(Number(x)),
  );
  const archiveTitle = page.period
    ? date(Date.parse(page.period.from), "UTC", {
        year: "numeric",
        month: archiveParts.length >= 2 ? "long" : undefined,
        day: archiveParts.length === 3 ? "numeric" : undefined,
      })
    : "";
  const title = event
    ? info(event).title
    : organization
      ? org(organization)
      : page.country
        ? country(page.country)
        : page.cat
          ? t(categories[Number(page.cat)])
          : archiveTitle ||
            (dir
              ? t("directory")
              : view === "login"
                ? t("signIn")
                : view === "results"
                  ? t("events")
                  : path === routes.replays
                    ? t("replays")
                    : viewTitle(view));
  useEffect(() => {
    document.title = title + " · Mensa World Events";
  }, [title]);
  const breadcrumbs =
    event || page.period ? (
      <div className="breadcrumbs">
        <Link to="/">{viewTitle("home")}</Link>
        <span>›</span>
        <Link to="/events/">{t("events")}</Link>
        {crumbLabels.map((label, i) => (
          <span key={i}>
            ›{" "}
            {page.period && i === crumbLabels.length - 1 ? (
              label
            ) : (
              <Link
                to={"/events/" + archiveParts.slice(0, i + 1).join("/") + "/"}
              >
                {label}
              </Link>
            )}
          </span>
        ))}
        {event && <span>› {info(event).title}</span>}
      </div>
    ) : null;

  const subpageContent = (children?: ReactNode) => (
    <main className="wrap subpage">
      <button className="backLink" onClick={back}>
        <ArrowLeft />
        {t("back")}
      </button>
      {breadcrumbs}
      {children ?? (
        <h1 className="pageTitle" tabIndex={-1}>
          {t("pageUnavailable")}
        </h1>
      )}
    </main>
  );
  const extraKeys = keys.filter(
    (k) =>
      f[k] &&
      (!browse ||
        ![
          "cat",
          "days",
          "price",
          "hour",
          "spoken",
          "from",
          "to",
          "zone",
          "q",
          ...(isOnline ? ["archive"] : []),
          ...(view === "map" ? ["country"] : []),
        ].includes(k)),
  );
  const layout = (children: ReactNode) => (
    <>
      {view === "home" && (
        <div className="hero">
          <div className="wrap">
            <div className="heroGlobe">
              <Globe />
            </div>
            <div className="overline">
              <i />
              {t("internationalCalendar")}
            </div>
            <h1>
              {t("mensaAround")} <em>{t("theWorld")}</em>
            </h1>
            {searchBar}
          </div>
        </div>
      )}
      <main className="wrap">
        {breadcrumbs}
        {view !== "home" && (
          <>
            <div className="sectionTitle">
              <h2>{isOnline ? t("onlineEvents") : title}</h2>
              {!dir && shareButton}
            </div>
            {browse ? <BrowseFilters /> : dir ? query : searchBar}
          </>
        )}
        {(panel === "filters" || panel === "dates") && filters}
        {!subpage && panel === "share" && share}
        {!isOnline && denied && panel !== "filters" && (
          <p role="status">{t("chooseACityManually")}</p>
        )}
        {active &&
          !dir &&
          (!browse || extraKeys.length > 0 || (!isOnline && gps)) && (
            <div className="toolbar">
              {!browse && (
                <button onClick={clear}>
                  <X />
                  {t("clear")}
                </button>
              )}
              {extraKeys.map((k) => (
                <button key={k} onClick={() => change({ [k]: undefined })}>
                  {chip(k)} <X />
                </button>
              ))}
              {!isOnline && gps && (
                <button onClick={() => loc(undefined)}>
                  GPS <X />
                </button>
              )}
            </div>
          )}
        {children}
      </main>
    </>
  );
  const listing = (children: ReactNode, sizePicker?: ReactNode) => (
    <>
      <div className="sectionTitle">
        <div className="resultCount">
          <strong>
            {results.length} {t("eventCountLabel")}
          </strong>
          {browse && active && (
            <button className="resetOnline" onClick={clear}>
              <X />
              {t("reset")}
            </button>
          )}
        </div>
        {view !== "calendar" && (
          <div className="catalogTools">
            <select
              aria-label={t("sort")}
              value={f.sort || ""}
              onChange={(e) => change({ sort: e.target.value || undefined })}
            >
              <option value="">{t(f.q ? "relevance" : "defaultOrder")}</option>
              <option value="date">{t("earliestFirst")}</option>
              <option value="latest">{t("latestFirst")}</option>
            </select>
            {sizePicker}
            {switcher}
          </div>
        )}
        {view === "home" && shareButton}
      </div>
      {view === "calendar" && !results.length && empty}
      {!results.length && view !== "calendar" ? empty : children}
    </>
  );
  const footer = (
    <footer className="wrap">
      <Brand />
      <span>{testNotice}</span>
      <button onClick={directory}>{t("directory")}</button>
    </footer>
  );
  return {
    header,
    footer,
    session,
    allowed,
    testNotice,
    signin,
    layout,
    query,
    dates,
    clear,
    chip,
    togglePanel,
    quickDates,
    choice,
    detailState,
    clearLocation: () => loc(undefined),
    browseCatalog: catalogItems,
    subpageContent,
    event,
    organization,
    forOrg,
    url,
    link,
    allOrg,
    matchingOrgs: found.organizations,
    profile,
    poster,
    now,
    shareButton,
    panel,
    share,
    visit,
    card,
    featured,
    online,
    replays,
    directory,
    openPage,
    listing,
    results,
    cards,
    active,
    open,
    zone,
    gps,
    locate,
    go,
    f,
    change,
    subpage,
    view,
    page,
    path,
  };
}
