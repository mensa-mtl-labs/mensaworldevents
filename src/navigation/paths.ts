import { published } from "./permalinks.ts";
import {
  cities,
  organizers,
  events,
  day,
  dateKey,
  parseFilters,
  type Filters,
  type EventItem,
} from "../catalog/catalog.ts";

export const routes: Record<string, string> = {
  home: "/",
  login: "/login",
  results: "/events",
  map: "/in-person",
  calendar: "/calendar",
  online: "/online",
  replays: "/online/replays",
  directory: "/organizations",
};
const slug = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
// The build and every browser must use the same paths regardless of ICU version.
export const countries: Record<string, string> = {
  AT: "austria",
  CZ: "czechia",
  JP: "japan",
  ZA: "south-africa",
  FR: "france",
  AU: "australia",
  BR: "brazil",
  MX: "mexico",
  US: "united-states",
  SE: "sweden",
  DE: "germany",
  IN: "india",
  SG: "singapore",
  CA: "canada",
  AR: "argentina",
  NZ: "new-zealand",
  NO: "norway",
  KR: "south-korea",
  MY: "malaysia",
  BO: "bolivia",
  MN: "mongolia",
  BT: "bhutan",
};
export const organizations: Record<string, string> = {
  ...Object.fromEntries(
    organizers
      .filter((o) => o.kind === "national")
      .map((o) => [o.id, "mensa-" + countries[o.country!]]),
  ),
  US: "american-mensa",
  INT: "mensa-international",
  MF: "mensa-foundation",
  FB: "far-and-bright",
  SIG: "photography-sig",
};
export const categorySlugs = [
  "international-gatherings",
  "national-gatherings",
  "local-meetups",
  "culture",
  "games",
  "talks",
  "outdoors",
  "interest-groups",
  "trips",
  "family",
  "governance",
  "other",
];
const citySlugs = Object.fromEntries(
  cities.map((p) => [p.key, slug(p.city + "-" + p.code)]),
);
const reverse = (dict: Record<string, string>, v: string) =>
  Object.keys(dict).find((k) => dict[k] === v);
const localDate = (n: number, z: string) => dateKey(n, z).slice(0, 10);
export function periodPath(e: EventItem) {
  const a = localDate(e.start, e.zone),
    b = localDate(e.end - 1, e.zone);
  const depth = a === b ? 10 : a.slice(0, 7) === b.slice(0, 7) ? 7 : 4;
  return "/events/" + a.slice(0, depth).replaceAll("-", "/");
}
const reserved = new Set(Object.values(published));
const byPath = new Map<string, EventItem>();
const byId = new Map<string, string>();
for (const e of events) {
  if (published[e.id]) {
    const path = published[e.id];
    if (byPath.has(path)) throw Error("Duplicate permalink " + path);
    byPath.set(path, e);
    byId.set(e.id, path);
    continue;
  }
  const name = slug([e.englishTitle, e.place?.city].filter(Boolean).join(" "));
  if (!name || /^\d+$/.test(name)) throw Error("Invalid slug for " + e.id);
  const base = periodPath(e) + "/" + name;
  let path = base;
  for (let suffix = 2; byPath.has(path) || reserved.has(path); suffix++)
    path = base + "-" + suffix;
  byPath.set(path, e);
  byId.set(e.id, path);
}
export function eventPath(e: EventItem) {
  return byId.get(e.id)!;
}
type Period = { from: string; to: string };
export function overlaps(e: EventItem, period: Period) {
  return (
    localDate(e.start, e.zone) <= period.to &&
    localDate(e.end - 1, e.zone) >= period.from
  );
}
export type Page = {
  view: string;
  id?: string;
  profile?: string;
  country?: string;
  cat?: string;
  period?: Period;
};
const iso = (n: number) => new Date(n).toISOString().slice(0, 10);
export function resolvePage(input: string): Page {
  const path = input.replace(/\/$/, "") || "/";
  const view = reverse(routes, path);
  if (view) return { view: view === "replays" ? "online" : view };
  const event = byPath.get(path);
  if (event) return { view: "event", id: event.id };
  const [, kind, value, extra] = path.split("/");
  if (value && extra === undefined) {
    if (kind === "organizations") {
      const profile = reverse(organizations, value);
      if (profile) return { view: "organization", profile };
    }
    if (kind === "countries") {
      const country = reverse(countries, value);
      if (country) return { view: "results", country };
    }
    if (kind === "categories") {
      const i = categorySlugs.indexOf(value);
      if (i >= 0) return { view: "results", cat: String(i) };
    }
  }
  const parts = /^\/events\/(\d{4})(?:\/(\d{2})(?:\/(\d{2}))?)?$/.exec(path);
  if (parts) {
    const [, year, month, date] = parts;
    const from = [year, month || "01", date || "01"].join("-");
    if (parseFilters({ from }).from) {
      const to = date ? from : iso(Date.UTC(+year, month ? +month : 12, 0));
      return { view: "results", period: { from, to } };
    }
  }
  return { view: "missing" };
}
export const archiveYears = [
  ...new Set([
    ...events.flatMap((e) =>
      [e.start, e.end - 1].map((n) => Number(localDate(n, e.zone).slice(0, 4))),
    ),
    ...Array.from(byPath.keys(), (path) => Number(path.split("/")[2])),
  ]),
].sort();
export function staticPaths() {
  const paths = [
    ...Object.values(routes),
    ...byPath.keys(),
    ...Object.values(organizations).map((x) => "/organizations/" + x),
    ...Object.values(countries).map((x) => "/countries/" + x),
    ...categorySlugs.map((x) => "/categories/" + x),
  ];
  for (const y of archiveYears) {
    paths.push("/events/" + y);
    for (let n = Date.UTC(y, 0, 1); n < Date.UTC(y + 1, 0, 1); n += day) {
      const path = "/events/" + iso(n).replaceAll("-", "/");
      if (path.endsWith("/01")) paths.push(path.slice(0, -3));
      paths.push(path);
    }
  }
  return paths;
}
const fields: Record<string, string> = {
  cat: "category",
  org: "organization",
  spoken: "language",
  center: "city",
  zone: "timezone",
  list: "layout",
};
const values: Record<string, Record<string, string>> = {
  cat: Object.fromEntries(categorySlugs.entries()),
  org: organizations,
  center: citySlugs,
  continent: Object.fromEntries(
    [
      "europe",
      "asia",
      "africa",
      "oceania",
      "south-america",
      "north-america",
    ].entries(),
  ),
  format: { 0: "in-person", 1: "online", 2: "hybrid" },
  list: { yes: "list" },
  duration: { short: "short", long: "multi-day" },
  hour: { 0: "night", 1: "morning", 2: "afternoon", 3: "evening" },
  tag: { Chess: "chess", Science: "science", Photo: "photo", Mensa: "mensa" },
};
export const pageSizes = [12, 24, 48, 96] as const;
export const defaultPageSize = 24;
const state: Record<string, RegExp> = {
  mode: /^(year|month|week|day|agenda)$/,
  projection: /^globe$/,
  marker: /^[A-Z,-]{2,160}$/,
  zoom: /^\d{1,2}(\.\d+)?$/,
  lat: /^-?\d{1,2}(\.\d+)?$/,
  lng: /^-?\d{1,3}(\.\d+)?$/,

  collection: /^major-gatherings$/,
  sort: /^(date|latest)$/,
};
export function parseQuery(query: Record<string, unknown>): Filters {
  const raw: Filters = {};
  for (const [key, value] of Object.entries(query)) {
    if (typeof value !== "string" || !value) continue;
    const k = reverse(fields, key) ?? key;
    if (
      Object.hasOwn(fields, key) ||
      (!Object.hasOwn(values, k) &&
        !Object.hasOwn(fields, k) &&
        ![
          "q",
          "from",
          "to",
          "country",
          "radius",
          "archive",
          "days",
          "price",
        ].includes(k))
    )
      continue;
    const table = Object.hasOwn(values, k) ? values[k] : undefined;
    raw[k] = table
      ? value
          .split(",")
          .map((v) => reverse(table, v) ?? "")
          .join(",")
      : value;
  }
  const result = parseFilters(raw);
  if (pageSizes.some((size) => String(size) === query.perPage))
    result.perPage = String(query.perPage);
  if (typeof query.page === "string" && /^[1-9]\d{0,3}$/.test(query.page))
    result.page = query.page;
  for (const [k, re] of Object.entries(state))
    if (typeof query[k] === "string" && re.test(query[k])) result[k] = query[k];
  const date = parseFilters({ from: query.date }).from;
  if (date) result.date = date;
  return result;
}
export function publicQuery(filters: Filters): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, v] of Object.entries(filters)) {
    if (!v || ["id", "profile", "view"].includes(key)) continue;
    const table = values[key];
    const encoded = table
      ? v
          .split(",")
          .map((x) => table[x])
          .filter(Boolean)
          .join(",")
      : v;
    if (encoded) result[fields[key] ?? key] = encoded;
  }
  return result;
}
export function redirectPath(raw: unknown) {
  if (typeof raw !== "string" || !/^\/(?!\/)/.test(raw) || raw.includes("\\"))
    return "/";
  const page = resolvePage(raw.split("?")[0]);
  return ["missing", "login"].includes(page.view) ? "/" : raw;
}
export function onlineFilters(filters: Filters, replay: boolean): Filters {
  const keys = [
    "q",
    "spoken",
    "cat",
    "price",
    "org",
    "tag",
    "duration",
    "sort",
    "list",
    "page",
    "perPage",
  ];
  if (!replay) keys.push("days", "from", "to", "hour", "zone");
  return Object.fromEntries(
    Object.entries(filters).filter(([key]) => keys.includes(key)),
  );
}
