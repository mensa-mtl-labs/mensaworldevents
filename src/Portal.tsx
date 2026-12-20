import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearch, useNavigate } from "@tanstack/react-router";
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
  LockKeyhole,
} from "lucide-react";
import {
  places,
  cities,
  events,
  categories,
  visible,
  matches,
  sites,
  orgs,
  day,
  languages,
  dateKey,
  type EventItem,
  type Filters,
} from "./catalog";
import { Locale, useText, continents, formats } from "./i18n";
import { Globe, Atlas } from "./Atlas";
import { Calendar } from "./Calendar";
import { EventShelf } from "./EventShelf";

const nav = [
  "Découvrir|Discover|探索|استكشف",
  "Carte|Map|地图|الخريطة",
  "Calendrier|Calendar|日历|التقويم",
  formats[1],
];
const views = ["home", "map", "calendar", "online"];
const icons = [Compass, MapIcon, CalendarDays, Monitor];
const keys = [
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
const accounts = ["demo", "membre", "guest"];
const allOrg = [
  ...places.filter((p) => p.site).map((p) => p.code),
  ...Object.keys(orgs),
];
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
function Shell({ languageMenu }: { languageMenu: ReactNode }) {
  const { t, org, country, lang, info, date, period, language } = useText();
  const f: Filters = useSearch({ from: "/" });
  const navigate = useNavigate();
  const change = (patch: Filters, replace = false) =>
    void navigate({
      to: "/",
      search: { ...f, ...patch },
      replace,
      resetScroll: false,
    });
  const [session, signin] = useState(sessionStorage.getItem("demo") || "");
  const [error, warn] = useState(false),
    [panel, show] = useState(""),
    [copied, copy] = useState(false),
    [countryTab, toggleTab] = useState(true);
  const [gps, loc] = useState<{ x: number; y: number }>(),
    [denied, deny] = useState(false);
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const handle = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(handle);
  }, []);
  const view = f.view || "home";
  const zone = f.zone && zones.includes(f.zone) ? f.zone : systemZone;
  const reset = Object.fromEntries(keys.map((k) => [k, undefined]));
  const scroll = () => window.scrollTo(0, 0);
  const go = (v: string, patch: Filters = {}) => {
    change({ view: v, id: undefined, profile: undefined, ...patch });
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
  const items = base.filter(
    (e) =>
      matches(e, f, zone, gps) ||
      !!(
        f.q &&
        e.place &&
        country(e.place.code)
          .toLocaleLowerCase()
          .includes(f.q.toLocaleLowerCase()) &&
        matches(e, { ...f, q: undefined }, zone, gps)
      ),
  );
  const online = items.filter((e) => e.format !== 0);
  const featured = items.filter((e) => e.category < 2);
  const event = events.find((e) => e.id === f.id && visible(e, now));
  const organization = allOrg.find((o) => o === f.profile);
  const forOrg = (id: string) =>
    upcoming.filter((e) => e.org === id || e.co === id);
  const url = (id: string) =>
    sites[id] ?? places.find((p) => p.code === id)?.site;
  const subpage = !!(f.id || organization);
  const openPage = (patch: Filters) => {
    show("");
    void navigate({
      to: "/",
      search: { ...f, id: undefined, profile: undefined, ...patch },
      state: (prev) => ({ ...prev, portalReturn: true }),
      resetScroll: true,
    });
  };
  const open = (e: EventItem) => openPage({ id: e.id });
  const back = () => {
    if (window.history.state?.portalReturn) window.history.back();
    else go(f.view || (organization ? "directory" : "home"));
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
  }, [f.id, f.profile, session]);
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
    "Démonstration · Données fictives|Demo · Fictional events|演示 · 虚构活动|عرض تجريبي · فعاليات وهمية",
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
                if (subpage || view === "directory")
                  change({
                    view: "results",
                    profile: undefined,
                    id: undefined,
                  });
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
                warn(false);
              }}
            >
              <LogOut />
            </button>
          )}
        </div>
      </div>
    </header>
  );
  if (!session)
    return (
      <>
        {header}
        <main className="wrap login">
          <div className="intro">
            <Globe />
            <div className="overline">
              <i />
              {t(
                "Communauté internationale|International community|国际社区|المجتمع الدولي",
              )}
            </div>
            <h1>
              {t("Mensa autour|Mensa around|探索门萨|منسا حول")}{" "}
              <em>{t("du monde|the world|世界|العالم")}</em>
            </h1>
            <p>
              {t(
                "Des rencontres près de chez vous, à l’étranger et en ligne.|Meet members near you, abroad and online.|与身边、海外及线上的会员相聚。|تعرّف على الأعضاء محليًا وحول العالم وعبر الإنترنت.",
              )}
            </p>
          </div>
          <form
            className="loginBox"
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget),
                id = String(d.get("member"));
              if (accounts.includes(id) && d.get("pass") === "world") {
                sessionStorage.setItem("demo", id);
                signin(id);
                scroll();
              } else warn(true);
            }}
          >
            <LockKeyhole />
            <h2>{t("Accès membres|Member sign in|会员登录|دخول الأعضاء")}</h2>
            <label>
              {t("Identifiant|Username|用户名|اسم المستخدم")}
              <input
                name="member"
                defaultValue="demo"
                autoComplete="off"
                required
              />
            </label>
            <label>
              {t("Mot de passe|Password|密码|كلمة المرور")}
              <input
                name="pass"
                type="password"
                defaultValue="world"
                autoComplete="off"
                required
              />
            </label>
            {error && (
              <p role="alert">
                {t(
                  "Compte de démo incorrect|Invalid demo account|演示账号错误|بيانات غير صحيحة",
                )}
              </p>
            )}
            <button className="primary">
              {t("Entrer dans le portail|Enter portal|进入|دخول")}
              <ArrowRight />
            </button>
            <small>{testNotice}</small>
            <p>
              {t("Comptes publics|Public accounts|公共账号|حسابات عامة")}{" "}
              <bdi>demo / membre / guest</bdi> · <bdi>world</bdi>
            </p>
            <p>
              {t(
                "Connexion simulée. Ne saisissez aucun mot de passe réel.|Simulated sign-in. Never enter a real password.|模拟登录，请勿输入真实密码。|دخول تجريبي. لا تستخدم كلمة مرور حقيقية.",
              )}
            </p>
          </form>
        </main>
      </>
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
  const chip = (k: string) => {
    const v = f[k]!;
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
        {f[key]?.includes(",") && (
          <option value={f[key]}>
            {f[key]!.split(",")
              .map((i) => t(options[Number(i)] || ""))
              .join(", ")}
          </option>
        )}
        {options.map((v, i) => (
          <option key={i} value={vals ? vals[i] : String(i)}>
            {t(v)}
          </option>
        ))}
      </select>
    </label>
  );
  const query = (
    <label className="query">
      <Search />
      <input
        placeholder={t(
          "Ville, événement, mot-clé…|City, event, keyword…|城市、活动、关键词|مدينة، فعالية، كلمة…",
        )}
        value={f.q || ""}
        onChange={(e) => change({ q: e.target.value || undefined }, true)}
      />
    </label>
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
    const schedule = e.video
      ? range
      : sameDay
        ? time.formatRange(e.start, e.end)
        : range + " · " + time.format(e.start);
    const content = info(e);
    return (
      <button className="eventCard" key={e.id} onClick={() => open(e)}>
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
                {e.place.city}, {country(e.place.code)}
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
            {e.langs.map((l) => language.of(l)).join(" · ")}
          </span>
        </div>
        <ArrowUpRight className="cardArrow" />
      </button>
    );
  };
  const cards = (data: EventItem[], list = !!f.list) => (
    <div className={list ? "cards rows" : "cards"}>{data.map(card)}</div>
  );
  const section = (title: string, data: EventItem[], click: () => void) =>
    data.length > 0 && (
      <EventShelf title={t(title)} seeAll={click}>
        {data.map(card)}
      </EventShelf>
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
                ? go("results", { country: id, format: "0,2" })
                : openPage({ profile: id })
            }
          >
            {countryTab ? country(id) : org(id)}
          </button>
        ))}
      </div>
    </section>
  );
  const results = view === "online" && f.archive !== "replay" ? online : items;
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
    <button className="org" key={id} onClick={() => openPage({ profile: id })}>
      <span>{id}</span>
      {org(id)} · {forOrg(id).length}
      <ChevronRight />
    </button>
  );
  const link = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <ExternalLink />
    </a>
  );
  const shared = new URL(location.pathname, location.origin);
  if (event) shared.searchParams.set("id", event.id);
  else
    for (const [k, v] of Object.entries(f))
      if (v && !(gps && k === "radius")) shared.searchParams.set(k, v);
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
  function detail(e: EventItem) {
    const text = info(e);
    const actual =
      Object.keys(e.texts).find((k) => e.texts[k] === text) || e.original;
    const primaryZone = e.format === 1 ? systemZone : e.zone;
    const secondaryZone = e.format === 1 ? e.zone : systemZone;
    const when = (z: string) =>
      new Intl.DateTimeFormat(lang, {
        timeZone: z,
        dateStyle: "medium",
        timeStyle: "short",
      }).formatRange(e.start, e.end) +
      " · " +
      z;
    return (
      <article className="eventPage">
        <div className="storyLead">
          <div className="cover" style={poster(e.photo)} />
          <div className="storyHeading">
            <div className="overline">
              {t(formats[e.format])} · {t(categories[e.category])}
              {(e.category < 2 || e.org === "FB") && <div>{testNotice}</div>}
            </div>
            <h1 className="pageTitle" tabIndex={-1} dir="auto" lang={actual}>
              {text.title}
            </h1>
            {e.end <= now && (
              <small>
                {t("Événement terminé|Event ended|活动已结束|انتهت الفعالية")}
              </small>
            )}
            <div className="fact">
              <CalendarDays />
              <div>
                {when(primaryZone)}
                {e.zone !== systemZone && <p>{when(secondaryZone)}</p>}
              </div>
            </div>
            {e.format !== 1 && e.place && (
              <div className="fact">
                <MapPin />
                {e.venue}, {country(e.place.code)}
              </div>
            )}
            <div className="fact">
              <Languages />
              {t(
                "Langues parlées|Spoken languages|活动语言|اللغات المستخدمة",
              )}{" "}
              · {e.langs.map((l) => language.of(l)).join(", ")}
            </div>
            {shareButton}
            {panel === "share" && share}
          </div>
        </div>
        <div className="storyBody">
          <div>
            <h2>
              {t(
                "À propos de la rencontre|About the event|活动介绍|عن الفعالية",
              )}
            </h2>
            {actual !== lang && (
              <p className="fallback">
                {t(
                  "Texte disponible en|Text available in|内容语言|النص متاح باللغة",
                )}{" "}
                {language.of(actual)}
              </p>
            )}
            <p className="description" dir="auto" lang={actual}>
              {text.description}
            </p>
            <div className="stack">
              {[e.org, e.co].map(
                (id, i) =>
                  id && (
                    <div key={id}>
                      <small>
                        {t(
                          i
                            ? "Coorganisation|Co-host|协办|منظّم مشارك"
                            : "Organisation|Host|主办|المنظّم",
                        )}
                      </small>
                      {profile(id)}
                      {url(id) &&
                        link(
                          url(id)!,
                          t(
                            "Site officiel|Official site|官方网站|الموقع الرسمي",
                          ),
                        )}
                    </div>
                  ),
              )}
            </div>
            {e.registration &&
              e.end > now &&
              link(
                e.registration,
                t(
                  "Inscription fictive · example.org|Demo registration · example.org|模拟报名 · example.org|تسجيل تجريبي · example.org",
                ),
              )}
            {e.video &&
              link(
                e.video,
                t(
                  "Replay de démonstration · YouTube|Sample replay · YouTube|演示回放 · YouTube|تسجيل تجريبي · YouTube",
                ),
              )}
          </div>
          <div className="placeBlock">
            {e.format !== 1 && e.place && (
              <>
                <p>
                  {e.venue}, {country(e.place.code)}
                </p>
                <Atlas mini items={[e]} />
                {link(
                  "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent([e.place.y, e.place.x].join(",")),
                  t(
                    "Voir sur Google Maps|View on Google Maps|在 Google 地图中查看|عرض على خرائط Google",
                  ),
                )}
              </>
            )}
          </div>
        </div>
        <small>
          {t("Mis à jour|Updated|更新|تحديث")} ·{" "}
          {date(e.updated, zone, { dateStyle: "medium" })} · {testNotice}
        </small>
      </article>
    );
  }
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
  return (
    <>
      {header}
      {subpage && (
        <main className="wrap subpage">
          <button className="backLink" onClick={back}>
            <ArrowLeft />
            {t("Retour|Back|返回|رجوع")}
          </button>
          {f.id ? (
            event ? (
              detail(event)
            ) : (
              <h1 className="pageTitle" tabIndex={-1}>
                {t(
                  "Événement indisponible|Event unavailable|活动不可用|الفعالية غير متاحة",
                )}
              </h1>
            )
          ) : (
            organization && (
              <article className="profilePage">
                <h1 className="pageTitle" tabIndex={-1}>
                  {org(organization)}
                </h1>
                <p>
                  {orgs[organization]
                    ? t(
                        "Communauté internationale|International community|国际社区|مجتمع دولي",
                      )
                    : country(organization) +
                      " · " +
                      t(
                        "Rencontres du groupe national et de ses sections locales.|Events by this national group and its local chapters.|国家组织及地方分会的活动。|فعاليات المنظمة الوطنية وفروعها المحلية.",
                      )}
                </p>
                {url(organization) &&
                  link(
                    url(organization)!,
                    t("Site officiel|Official site|官网|الموقع الرسمي"),
                  )}
                <h2>{t("À venir|Upcoming|即将举行|قريباً")}</h2>
                {cards(forOrg(organization), false)}
              </article>
            )
          )}
        </main>
      )}
      {/* Keep the map position and calendar period when returning from a detail page. */}
      {(!subpage || view === "map" || view === "calendar") && (
        <div hidden={subpage}>
          {view === "home" && (
            <div className="hero">
              <div className="wrap">
                <Globe />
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
            {view !== "home" && (
              <>
                <div className="sectionTitle">
                  <h2>
                    {dir
                      ? t("Annuaire|Directory|目录|الدليل")
                      : viewTitle(view)}
                  </h2>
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
            {dir ? (
              <>
                {[...continents, "International|International|国际|دولي"].map(
                  (c, i) => {
                    const ids = allOrg.filter(
                      (id) =>
                        (places.find((p) => p.code === id)?.continent ?? 6) ===
                          i &&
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
                  },
                )}
              </>
            ) : view === "home" && !active ? (
              <>
                {section(
                  "Grands rassemblements|Major gatherings|大型聚会|اللقاءات الكبرى",
                  featured,
                  () => go("results", { cat: "0,1" }),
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
                        onClick={() => go("results", { cat: String(i) })}
                      >
                        {t(s)}
                      </button>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <>
                <div className="sectionTitle">
                  {view === "online" && tabs}
                  <strong>
                    {results.length} {t("événements|events|个活动|فعاليات")}
                  </strong>
                  {view !== "map" && view !== "calendar" && switcher}
                  {view === "home" && shareButton}
                </div>
                {view === "calendar" &&
                  choice(
                    "zone",
                    "Fuseau|Time zone|时区|منطقة زمنية",
                    zones,
                    zones,
                  )}
                {!results.length && view !== "calendar" ? (
                  empty
                ) : view === "map" ? (
                  <Atlas
                    items={results}
                    renderEvents={(group) => cards(group, false)}
                    showOnline={() => go("online")}
                    center={gps || cities.find((p) => p.key === f.center)}
                    radius={Number(f.radius || 50)}
                    locate={locate}
                  />
                ) : view === "calendar" ? (
                  <Calendar
                    startDate={f.from}
                    endDate={f.to}
                    items={results}
                    zone={zone}
                    range={(from, to) => change({ from, to })}
                    open={open}
                  />
                ) : (
                  cards(results)
                )}
              </>
            )}
          </main>
        </div>
      )}
      <footer className="wrap">
        <Brand />
        <span>{testNotice}</span>
        <button onClick={directory}>
          {t("Annuaire|Directory|目录|الدليل")}
        </button>
      </footer>
    </>
  );
}
