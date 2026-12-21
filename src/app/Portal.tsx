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
  Globe2,
  Compass,
  Map as MapIcon,
  LayoutGrid,
  List,
  X,
  Share2,
  Copy,
  ExternalLink,
  ArrowUpRight,
  Play,
  Languages,
  ArrowLeft,
  Check,
} from "lucide-react";
import {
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

const nav = [
  "Découvrir|Discover|探索|استكشف",
  "Carte|Map|地图|الخريطة",
  "Calendrier|Calendar|日历|التقويم",
  formats[1],
];
const views = ["home", "map", "calendar", "online"];
const icons = [Compass, MapIcon, CalendarDays, Monitor];
const keys = [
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
const systemZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const zones = [
  ...new Set([
    systemZone,
    "UTC",
    ...Intl.supportedValuesOf("timeZone"),
    ...cities.map((p) => p.zone),
  ]),
];

const allOrg = Object.keys(organizations);
const poster = (i: EventItem["photo"]) => {
  if (typeof i === "string")
    return {
      backgroundImage:
        "url(" + import.meta.env.BASE_URL + "activities/" + i + ".jpg)",
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  const n = i < 9 ? 3 : 2,
    k = i < 9 ? i : i - 9;
  return {
    backgroundImage:
      "url(" +
      import.meta.env.BASE_URL +
      (n === 3 ? "cities" : "places") +
      ".png)",
    backgroundPosition:
      ((k % n) * 100) / (n - 1) +
      "% " +
      (Math.floor(k / n) * 100) / (n - 1) +
      "%",
    backgroundSize: n * 100 + 0.6 + "% auto",
  };
};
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
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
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
              <Globe2 />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
              >
                {languages.map((l, i) => (
                  <option key={l} value={l}>
                    {["FR", "EN", "中文", "العربية"][i]}
                  </option>
                ))}
              </select>
            </label>
            <button
              title={theme || "auto"}
              aria-label="Theme"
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
  const { f, change, visit, page, path } = usePortalLocation(session);
  const { view } = page;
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

  const zone = f.zone && zones.includes(f.zone) ? f.zone : systemZone;
  const reset = Object.fromEntries(
    [...keys, "sort", "list", "page", "marker"].map((k) => [k, undefined]),
  );
  const scroll = () => window.scrollTo(0, 0);
  const go = (v: string, patch: Filters = {}) => {
    change(patch, false, v === view && v !== "home" ? path : routes[v]);
    show("");
    scroll();
  };
  const active = keys.some((k) => f[k]) || !!gps;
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
  const candidates = (f.collection ? majorGatherings(source) : source)
    .filter((e) => !page.period || overlaps(e, page.period))
    .filter(
      (e) => view !== "online" || f.archive === "replay" || e.format !== 0,
    )
    .filter((e) => matches(e, criteria, zone, gps));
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
    go(view, reset);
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
  const viewTitle = (v: string) =>
    t(nav[views.indexOf(v)] || "Résultats|Results|搜索结果|النتائج");
  const testNotice = t(
    "Démonstration · Données d’exemple|Demo · Sample data|演示 · 示例数据|عرض تجريبي · بيانات نموذجية",
  );
  const switcher = (
    <div className="switch">
      <button
        aria-label="Grid"
        aria-pressed={!f.list}
        onClick={() => change({ list: undefined })}
      >
        <LayoutGrid />
      </button>
      <button
        aria-label="List"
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
                  {t(nav[i])}
                </button>
              );
            })}
          </nav>
        )}
        <div className="tools">
          {session && (
            <button
              aria-label={t("Recherche|Search|搜索|البحث")}
              onClick={() => {
                if (subpage || view === "directory") go("results", reset);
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
              aria-label={t("Déconnexion|Log out|退出|خروج")}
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
      ["Ce jour|Today|今天|اليوم", 0, 0],
      ["Demain|Tomorrow|明天|غدًا", 1, 1],
      ["Ce week-end|This weekend|本周末|نهاية الأسبوع", saturday, saturday + 1],
      ["7 jours|7 days|7 天|٧ أيام", 0, 6],
      ["30 jours|30 days|30 天|٣٠ يومًا", 0, 29],
      [
        "Ce mois|This month|本月|هذا الشهر",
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
    if (k === "collection")
      return t(
        "Grands rassemblements|Major gatherings|大型聚会|اللقاءات الكبرى",
      );
    if (k === "spoken") return language.of(v) || v;
    if (k === "org") return org(v);
    if (k === "duration") return v === "short" ? "< 24 h" : "≥ 24 h";
    if (k === "radius") return v + " km";
    if (k === "archive")
      return t(
        v === "past"
          ? "Passés|Past|过去|سابقة"
          : "Replays|Replays|回放|تسجيلات",
      );
    return v;
  };
  const choice = (
    key: string,
    label: string,
    options: string[],
    vals?: string[],
  ) => (
    <div className="filterChoice">
      <label>
        {t(label)}
        <select
          value={f[key] ?? ""}
          onChange={(e) => {
            if (key === "center") loc(undefined);
            change({ [key]: e.target.value || undefined }, true);
          }}
        >
          <option value="">
            {key === "zone"
              ? systemZone
              : key === "archive"
                ? t("À venir|Upcoming|即将举行|قريباً")
                : t("Tous|All|全部|الكل")}
          </option>
          {f[key]?.includes(",") && <option value={f[key]}>{chip(key)}</option>}
          {options.map((v, i) => (
            <option key={i} value={vals ? vals[i] : String(i)}>
              {t(v)}
            </option>
          ))}
        </select>
      </label>
      {["country", "spoken", "format", "cat"].includes(key) && f[key] && (
        <details data-filter={key}>
          <summary>
            {t("Sélection multiple|Select multiple|多选|تحديد متعدد")}
          </summary>
          {options.map((option, i) => {
            const value = vals?.[i] ?? String(i);
            const selected = f[key]!.split(",");
            return (
              <label key={value}>
                <input
                  type="checkbox"
                  value={value}
                  checked={selected.includes(value)}
                  onChange={(ev) => {
                    const next = ev.target.checked
                      ? [...selected, value]
                      : selected.filter((v) => v !== value);
                    change({ [key]: next.join(",") || undefined }, true);
                  }}
                />
                {t(option)}
              </label>
            );
          })}
        </details>
      )}
    </div>
  );
  const query = (
    <SearchBox
      value={f.q ?? ""}
      results={found}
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
          {t(i ? "Au|Until|至|إلى" : "Du|From|从|من")}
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
          : f.from ||
            f.to ||
            t("Toutes les dates|Any date|所有日期|كل التواريخ")}
      </button>
      <button
        type="button"
        aria-expanded={panel === "filters"}
        aria-controls="filters"
        onClick={() => togglePanel("filters")}
      >
        <SlidersHorizontal />
        {t("Filtres|Filters|筛选|تصفية")}
      </button>
      <button className="primary">
        {t("Rechercher|Search|搜索|بحث")}
        <ArrowRight />
      </button>
    </form>
  );
  const shareButton = (
    <button
      className="shareToggle"
      aria-expanded={panel === "share"}
      aria-controls="share"
      aria-label={t("Partager|Share|分享|مشاركة")}
      onClick={() => {
        copy(false);
        togglePanel("share");
      }}
    >
      <Share2 />
      {t("Partager|Share|分享|مشاركة")}
    </button>
  );
  const card = (e: EventItem) => {
    const tz = e.format === 1 ? zone : e.zone;
    const Icon = e.video ? Play : [MapPin, Monitor, Radio][e.format];
    const format = e.video
      ? t("Replay|Replay|回放|إعادة")
      : t(formats[e.format]);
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
    return (
      <Link
        className="eventCard"
        key={e.id}
        to={eventPath(e) + "/"}
        state={(prev) => ({ ...prev, portalReturn: true })}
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
          <small>
            <bdi>{org(e.org)}</bdi>
            {e.org === "FB" && (
              <em>{t("Voyage fictif|Sample trip|模拟行程|رحلة تجريبية")}</em>
            )}
            {e.program && e.end > now && (
              <em>
                {t(
                  e.program.status === "confirmed"
                    ? bookings[e.program.booking]
                    : statuses[e.program.status],
                )}
              </em>
            )}
            {e.registration && e.end > now && (
              <em>
                {t(
                  "Sur inscription|Registration required|需报名|التسجيل مطلوب",
                )}
              </em>
            )}
          </small>
          <b
            dir="auto"
            lang={e.texts[lang] ? lang : e.texts.en ? "en" : e.original}
          >
            {content.title}
          </b>
          <span className="rowFormat">
            {format}
            {sameDay && !e.video && " · " + range}
          </span>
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
              {e.format === 1 && !e.video
                ? " · " + tz.replaceAll("_", " ")
                : ""}
            </bdi>
          </span>
          <span>
            <Languages />
            {e.langs.length
              ? e.langs.map((l) => language.of(l)).join(" · ")
              : t(
                  "Langues à confirmer|Languages to be confirmed|语言待确认|اللغات غير مؤكدة",
                )}
          </span>
        </div>
        <ArrowUpRight className="cardArrow" />
      </Link>
    );
  };
  const cards = (data: EventItem[], list = !!f.list) => (
    <div className={list ? "cards rows" : "cards"}>{data.map(card)}</div>
  );
  const empty = (
    <div className="empty">
      <p>
        {t(
          "Aucun événement pour ces critères.|No matching events.|没有匹配的活动。|لا توجد نتائج.",
        )}
      </p>
      <button className="primary" onClick={clear}>
        {t("Réinitialiser|Reset|重置|إعادة الضبط")}
      </button>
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
        <h2>
          {t(
            panel === "dates"
              ? "Période|Date range|日期范围|الفترة"
              : "Filtres|Filters|筛选|تصفية",
          )}
        </h2>
        <button className="dismiss" onClick={() => show("")}>
          <X />
          {t("Fermer|Close|关闭|إغلاق")}
        </button>
      </div>
      {quickDates()}
      <div className="fields">
        {dates}
        {panel === "filters" && (
          <>
            {choice(
              "country",
              "Pays|Country|国家|البلد",
              places.map((p) => country(p.code)),
              places.map((p) => p.code),
            )}
            {choice("continent", "Continent|Continent|洲|القارة", continents)}
            {choice(
              "center",
              "Autour de|Near|附近|بالقرب من",
              cities.map((p) => p.city),
              cities.map((p) => p.key),
            )}
            {choice(
              "radius",
              "Rayon|Radius|半径|نطاق",
              ["10 km", "25 km", "50 km", "100 km", "250 km"],
              ["10", "25", "50", "100", "250"],
            )}
            {choice("format", "Format|Format|形式|الصيغة", formats)}
            {choice("cat", "Catégorie|Category|类别|الفئة", categories)}
            {choice(
              "org",
              "Organisation|Organization|组织|المنظمة",
              allOrg.map(org),
              allOrg,
            )}
            {choice(
              "spoken",
              "Langue|Language|语言|اللغة",
              [...new Set(events.flatMap((e) => e.langs))].map(
                (l) => language.of(l) || l,
              ),
              [...new Set(events.flatMap((e) => e.langs))],
            )}
            {choice(
              "tag",
              "Tags|Tags|标签|وسوم",
              ["Science", "Chess", "Photo", "Mensa"],
              ["Science", "Chess", "Photo", "Mensa"],
            )}
            {choice(
              "duration",
              "Durée|Duration|时长|المدة",
              ["< 24 h", "≥ 24 h"],
              ["short", "long"],
            )}
            {choice("hour", "Créneau|Time slot|时段|الوقت", [
              "00–06",
              "06–12",
              "12–18",
              "18–24",
            ])}
            {choice("zone", "Fuseau|Time zone|时区|منطقة زمنية", zones, zones)}
            {choice(
              "archive",
              "Archives|Archive|档案|الأرشيف",
              ["Passés|Past|过去|سابقة", "Replays|Replays|回放|تسجيلات"],
              ["past", "replay"],
            )}
            <button onClick={locate}>
              <MapPin />
              {gps ? "✓ " : ""}
              {t("Ma position|Near me|我的位置|موقعي")}
            </button>
          </>
        )}
      </div>
      {denied && (
        <p>
          {t(
            "Position indisponible. Choisissez une ville.|Location unavailable. Choose a city.|无法定位，请选城市。|اختر مدينة يدويًا.",
          )}
        </p>
      )}
      <div className="toolbar">
        <button onClick={clear}>
          {t("Réinitialiser|Reset|重置|إعادة الضبط")}
        </button>
        <button className="primary" onClick={apply}>
          {t("Voir les résultats|Show results|查看结果|عرض النتائج")} (
          {results.length})
        </button>
      </div>
    </div>
  );

  const profile = (id: string) => (
    <Link
      className="org"
      key={id}
      to={"/organizations/" + organizations[id] + "/"}
      state={(prev) => ({ ...prev, portalReturn: true })}
    >
      <span>{id}</span>
      {org(id)} · {forOrg(id).length}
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
          {t("Copier|Copy|复制|نسخ")}
        </button>
        {link("https://wa.me/?text=" + encodeURIComponent(idLink), "WhatsApp")}
        {link(
          "https://t.me/share/url?url=" + encodeURIComponent(idLink),
          "Telegram",
        )}
      </div>
    </div>
  );
  const tabs = (
    <div className="toolbar">
      <button
        aria-pressed={f.archive !== "replay"}
        onClick={() => change({ archive: undefined })}
      >
        {f.archive === "past"
          ? t("Passés|Past|过去|سابقة")
          : t("À venir|Upcoming|即将举行|قريباً")}
      </button>
      <button
        aria-pressed={f.archive === "replay"}
        onClick={() => change({ archive: "replay" })}
      >
        {t("Replays|Replays|回放|تسجيلات")}
      </button>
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
              ? t("Annuaire|Directory|目录|الدليل")
              : view === "login"
                ? t("Connexion|Sign in|登录|دخول")
                : view === "results"
                  ? t("Événements|Events|活动|الفعاليات")
                  : path === routes.replays
                    ? t("Replays|Replays|回放|تسجيلات")
                    : viewTitle(view));
  useEffect(() => {
    document.title = title + " · Mensa World Events";
  }, [title]);
  const breadcrumbs =
    event || page.period ? (
      <div className="breadcrumbs">
        <Link to="/">{viewTitle("home")}</Link>
        <span>›</span>
        <Link to="/events/">{t("Événements|Events|活动|الفعاليات")}</Link>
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
        {t("Retour|Back|返回|رجوع")}
      </button>
      {breadcrumbs}
      {children ?? (
        <h1 className="pageTitle" tabIndex={-1}>
          {t("Page indisponible|Page unavailable|页面不可用|الصفحة غير متاحة")}
        </h1>
      )}
    </main>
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
              {t(
                "Agenda international|International calendar|国际日历|التقويم الدولي",
              )}
            </div>
            <h1>
              {t("Mensa autour|Mensa around|探索门萨|منسا حول")}{" "}
              <em>{t("du monde|the world|世界|العالم")}</em>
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
              <h2>{title}</h2>
              {!dir && shareButton}
            </div>
            {dir ? query : searchBar}
          </>
        )}
        {(panel === "filters" || panel === "dates") && filters}
        {!subpage && panel === "share" && share}
        {denied && panel !== "filters" && (
          <p role="status">
            {t(
              "Choisissez une ville manuellement|Choose a city manually|请选择城市|اختر مدينة",
            )}
          </p>
        )}
        {active && !dir && (
          <div className="toolbar">
            <button onClick={clear}>
              <X />
              {t("Effacer|Clear|清除|مسح")}
            </button>
            {keys
              .filter((k) => f[k])
              .map((k) => (
                <button key={k} onClick={() => change({ [k]: undefined })}>
                  {chip(k)} <X />
                </button>
              ))}
            {gps && (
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
  const listing = (children: ReactNode) => (
    <>
      <div className="sectionTitle">
        {view === "online" && tabs}
        <strong>
          {results.length} {t("événements|events|个活动|فعاليات")}
        </strong>
        {view !== "map" && view !== "calendar" && (
          <div className="catalogTools">
            <select
              aria-label={t("Trier|Sort|排序|ترتيب")}
              value={f.sort || ""}
              onChange={(e) => change({ sort: e.target.value || undefined })}
            >
              <option value="">
                {t(
                  f.q
                    ? "Pertinence|Relevance|相关度|الصلة"
                    : "Tri par défaut|Default order|默认排序|الترتيب الافتراضي",
                )}
              </option>
              <option value="date">
                {t("Du plus ancien|Earliest first|最早优先|الأقدم أولاً")}
              </option>
              <option value="latest">
                {t("Du plus récent|Latest first|最新优先|الأحدث أولاً")}
              </option>
            </select>
            {switcher}
          </div>
        )}
        {view === "home" && shareButton}
      </div>
      {view === "calendar" &&
        choice("zone", "Fuseau|Time zone|时区|منطقة زمنية", zones, zones)}
      {!results.length && view !== "calendar" ? empty : children}
    </>
  );
  const footer = (
    <footer className="wrap">
      <Brand />
      <span>{testNotice}</span>
      <button onClick={directory}>{t("Annuaire|Directory|目录|الدليل")}</button>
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
