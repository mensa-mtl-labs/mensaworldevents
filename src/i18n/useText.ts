import { createContext, useContext } from "react";
import { places, orgs, languages, type EventItem } from "../catalog/catalog";
export const Locale = createContext("en");
export const continents = [
  "Europe|Europe|欧洲|أوروبا",
  "Asie|Asia|亚洲|آسيا",
  "Afrique|Africa|非洲|أفريقيا",
  "Océanie|Oceania|大洋洲|أوقيانوسيا",
  "Amérique du Sud|South America|南美洲|أمريكا الجنوبية",
  "Amérique du Nord|North America|北美洲|أمريكا الشمالية",
];
export const formats = [
  "Présentiel|In person|线下|حضوري",
  "En ligne|Online|在线|عبر الإنترنت",
  "Hybride|Hybrid|混合|هجين",
];
export function useText() {
  const lang = useContext(Locale);
  const t = (s: string) =>
    s.split("|")[languages.indexOf(lang)] ?? s.split("|")[0];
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
  return { t, lang, org, country, info, date, period, language };
}
