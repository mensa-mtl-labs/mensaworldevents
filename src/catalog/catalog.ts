import { createSearch } from "../services/searchService.ts";
import { languages } from "../i18n/messages.ts";
import { catalogService } from "../services/catalogProvider.ts";
import { majorIds } from "./editorial.ts";
import type { EventItem, Place } from "./catalogModel.ts";
import { dateKey, day } from "./catalogDates.ts";
export { dateKey, day };
export type { EventItem, Place };
export { languages };
export const { snapshot, catalog } = await catalogService.load();
export const { events, cities, organizations: organizers } = snapshot;
export const search = createSearch(snapshot, languages);
export const places = cities.filter((p) => p.key === p.code);
export const orgs: Record<string, string> = Object.fromEntries(
  organizers.filter((o) => o.name).map((o) => [o.id, o.name!]),
);
export const sites: Record<string, string> = Object.fromEntries(
  organizers.filter((o) => o.site).map((o) => [o.id, o.site!]),
);
export function majorGatherings(items: EventItem[]) {
  return catalog.select(items, majorIds);
}
export const categories = [
  "internationalGatherings",
  "nationalGatherings",
  "localMeetups",
  "culture",
  "games",
  "talksAndWorkshops",
  "outdoors",
  "interestGroups",
  "trips",
  "family",
  "governance",
  "other",
];

export const prices = {
  free: "free",
  paid: "paid",
  unknown: "priceNotProvided",
};
export const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export type Filters = Record<string, string | undefined>;
export function parseFilters(raw: Record<string, unknown>): Filters {
  const allowed: Record<string, RegExp> = {
    price: /^(free|paid|unknown)$/,
    days: /^(mon|tue|wed|thu|fri|sat|sun)(,(mon|tue|wed|thu|fri|sat|sun))*$/,
    q: /^.{1,150}$/u,
    from: /^\d{4}-\d\d-\d\d$/,
    to: /^\d{4}-\d\d-\d\d$/,
    country: /^[A-Z]{2}(,[A-Z]{2})*$/,
    center: /^[A-Z]{2}(-[A-Z]{3})?$/,
    org: /^[A-Z]{2,3}$/,
    tag: /^(Chess|Photo|Mensa|Science)$/,
    cat: /^(?:[0-9]|1[01])(?:,(?:[0-9]|1[01]))*$/,
    format: /^[012](,[012])*$/,
    spoken: /^[a-z]{2}(,[a-z]{2})*$/,
    radius: /^(10|25|50|100|250)$/,
    hour: /^[0-3]$/,
    continent: /^[0-5]$/,
    duration: /^(long|short)$/,
    zone: /^(?:[A-Za-z0-9_+/-]{1,60}|[+-](?:0\d|1[0-3]):[0-5]\d|\+14:00)$/,
    archive: /^(past|replay)$/,
    list: /^yes$/,
  };
  const filters: Filters = Object.fromEntries(
    Object.entries(raw)
      .filter(
        ([k, v]) =>
          Object.hasOwn(allowed, k) &&
          (typeof v === "string" ||
            typeof v === "number" ||
            typeof v === "boolean") &&
          allowed[k].test(String(v)),
      )
      .map(([k, v]) => [k, String(v)]),
  );
  for (const key of ["from", "to"]) {
    const iso = filters[key];
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== iso)
      delete filters[key];
  }
  if (filters.from && filters.to && filters.from > filters.to)
    [filters.from, filters.to] = [filters.to, filters.from];
  return filters;
}
export function visible(e: { end: number; video?: string }, now: number) {
  const limit = new Date(e.end);
  limit.setUTCFullYear(limit.getUTCFullYear() + 1);
  return !!e.video || now < limit.getTime();
}

export function distance(a: Pick<Place, "x" | "y">, b: Pick<Place, "x" | "y">) {
  const rad = Math.PI / 180;
  return (
    12742 *
    Math.asin(
      Math.min(
        1,
        Math.sqrt(
          Math.sin(((a.y - b.y) * rad) / 2) ** 2 +
            Math.cos(a.y * rad) *
              Math.cos(b.y * rad) *
              Math.sin(((a.x - b.x) * rad) / 2) ** 2,
        ),
      ),
    )
  );
}
export function matches(
  e: EventItem,
  f: Filters,
  zone: string,
  location?: { x: number; y: number },
) {
  const { place: p } = e;
  if (e.allDay) zone = e.zone;
  const includes = (key: string, value: unknown) =>
    !f[key] || f[key]?.split(",").includes(String(value));
  if (!includes("org", e.org) && !(e.co && includes("org", e.co))) return false;
  if (
    !includes("price", e.price ?? "unknown") ||
    !includes("format", e.format) ||
    !includes("cat", e.category) ||
    !includes("continent", p?.continent) ||
    !includes("country", p?.code) ||
    !includes("tag", e.tag) ||
    (f.spoken && !e.langs.some((l) => includes("spoken", l)))
  )
    return false;
  const center = location || cities.find((p) => p.key === f.center);
  if (
    center &&
    (e.locationKind === "country" ||
      !p ||
      distance(center, p) > Number(f.radius || 50))
  )
    return false;
  if (
    (f.from && dateKey(e.end - 1, zone).slice(0, 10) < f.from) ||
    (f.to && dateKey(e.start, zone).slice(0, 10) > f.to)
  )
    return false;
  if (f.days) {
    const start = Math.max(
      Date.parse(dateKey(e.start, zone).slice(0, 10)),
      f.from ? Date.parse(f.from) : -Infinity,
    );
    const end = Math.min(
      Date.parse(dateKey(e.end - 1, zone).slice(0, 10)),
      f.to ? Date.parse(f.to) : Infinity,
    );
    let found = false;
    for (let d = start; d <= end && d < start + 7 * day; d += day)
      if (includes("days", weekdays[new Date(d).getUTCDay()])) {
        found = true;
        break;
      }
    if (!found) return false;
  }
  if (
    f.hour &&
    (e.allDay ||
      Math.floor(Number(dateKey(e.start, zone).slice(-2)) / 6) !==
        Number(f.hour))
  )
    return false;
  if (
    f.duration &&
    !includes("duration", e.end - e.start >= day ? "long" : "short")
  )
    return false;
  return !f.q || search.matches(e, f.q);
}
