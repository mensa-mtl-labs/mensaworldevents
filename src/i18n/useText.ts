import { translate, locales } from "./messages";
import { createContext, useContext } from "react";
import { places, orgs, type EventItem } from "../catalog/catalog";
export const Locale = createContext("en");
export const continents = [
  "europe",
  "asia",
  "africa",
  "oceania",
  "southAmerica",
  "northAmerica",
];
export const formats = ["formatInPerson", "online", "hybrid"];
export function useText() {
  const lang = useContext(Locale);
  const t = (key: string | Record<string, string>) => translate(lang, key);
  const rtl = locales[lang].direction === "rtl";
  const region = new Intl.DisplayNames(lang, { type: "region" }),
    language = new Intl.DisplayNames(lang, { type: "language" });
  const country = (code: string) =>
    places.some((p) => p.code === code) ? region.of(code) || code : code;
  const org = (code: string) =>
    Object.hasOwn(orgs, code) ? orgs[code] : "Mensa " + country(code);
  const info = (e: EventItem) =>
    e.texts[lang] ?? e.texts.en ?? e.texts[e.original];
  const date = (
    n: number,
    timeZone: string,
    opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
  ) => new Intl.DateTimeFormat(lang, { timeZone, ...opts }).format(n);
  const period = (e: EventItem, zone = e.zone) =>
    new Intl.DateTimeFormat(lang, {
      timeZone: e.allDay ? e.zone : zone,
      day: "numeric",
      month: "short",
    }).formatRange(e.start, e.end - 1);
  return { t, rtl, lang, org, country, info, date, period, language };
}
