import data from "../data/timeZones/zones.json" with { type: "json" };
import { cities } from "../catalog/catalog.ts";

type Location = {
  country: string;
  reference?: number;
  population: number;
  city: Record<string, string>;
  aliases: string[];
};
const locations: Record<string, Location> = data;
const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const identifiers = new Map<string, string>([["UTC", "UTC"]]);
for (const [id, entry] of Object.entries(locations)) {
  for (const name of [id, ...entry.aliases]) identifiers.set(name, id);
}
const supported = new Set(
  [...Intl.supportedValuesOf("timeZone"), browserZone, "UTC"].map(
    (z) => identifiers.get(z) ?? z,
  ),
);
export const systemZone = identifiers.get(browserZone) ?? browserZone;
export function resolveZone(zone?: string) {
  if (zone && /^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(zone)) return zone;
  const id = zone && identifiers.get(zone);
  return id && supported.has(id) ? id : systemZone;
}

const normalize = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
export function zoneOptions(lang: string) {
  const localized = new Intl.DisplayNames(lang, { type: "region" });
  const english = new Intl.DisplayNames("en", { type: "region" });
  const order = new Intl.Collator(lang);
  return [...supported]
    .map((id) => {
      const entry = locations[id];
      const country = entry
        ? (localized.of(entry.country) ?? entry.country)
        : "";
      const city =
        entry?.city[lang] ??
        entry?.city.en ??
        id.split("/").at(-1)!.replaceAll("_", " ");

      const keywords = normalize(
        [
          id,
          city,
          country,
          entry?.country,
          entry && english.of(entry.country),
          ...(entry?.aliases ?? []),
          ...cities.filter((c) => c.zone === id).map((c) => c.city),
        ].join(" "),
      );
      return {
        id,
        city,
        country,
        keywords,
        reference: entry?.reference ?? 0,
        population: entry?.population ?? 0,
      };
    })
    .sort(
      (a, b) =>
        b.reference - a.reference ||
        b.population - a.population ||
        order.compare(a.country, b.country) ||
        order.compare(a.city, b.city),
    );
}

export function matchingZones(
  options: ReturnType<typeof zoneOptions>,
  query: string,
) {
  const words = normalize(query).split(" ");
  return options.filter((o) => words.every((w) => o.keywords.includes(w)));
}

const clocks = new Map<string, Intl.DateTimeFormat>();
export function offsetLabel(zone: string, instant: number) {
  let clock = clocks.get(zone);
  if (!clock) {
    clock = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      timeZoneName: "longOffset",
    });
    clocks.set(zone, clock);
  }
  const label = clock
    .formatToParts(instant)
    .find((part) => part.type === "timeZoneName")!.value;
  return label === "GMT" ? "UTC+00:00" : label.replace("GMT", "UTC");
}
export function offsetGroups(
  options: ReturnType<typeof zoneOptions>,
  instant: number,
) {
  const groups = new Map<string, typeof options>();
  for (const option of options) {
    const offset = offsetLabel(option.id, instant);
    const bucket = groups.get(offset);
    if (bucket) bucket.push(option);
    else groups.set(offset, [option]);
  }
  function minutes(label: string) {
    const [hours, minutes] = label.slice(4).split(":").map(Number);
    return (label[3] === "-" ? -1 : 1) * (hours * 60 + minutes);
  }
  return Array.from(groups, ([offset, zones]) => ({ offset, zones })).sort(
    (a, b) => minutes(a.offset) - minutes(b.offset),
  );
}
