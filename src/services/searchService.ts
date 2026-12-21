import type {
  CatalogSnapshot,
  EventItem,
  Place,
} from "../catalog/catalogModel.ts";
import { dateKey } from "../catalog/catalogDates.ts";

const normalize = (s: string) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const tokens = (s: string) => normalize(s).split(" ").filter(Boolean);

// Accept one insertion, deletion, substitution or adjacent transposition.
function near(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return near(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}

function keywords(...fields: (string | undefined)[]) {
  return [...new Set(tokens(fields.join(" ")))];
}
function relevance(terms: string[], fields: string[][]) {
  let score = 0;
  for (const term of terms) {
    let best = 0;
    const infix = /[\p{Script=Han}\p{Script=Arabic}]/u.test(term);
    const fuzzy = term.length >= 5 && /^\p{L}+$/u.test(term);
    for (const [index, words] of fields.entries()) {
      const weight = 7 - index;
      for (const word of words) {
        const quality =
          word === term
            ? 40
            : word.startsWith(term)
              ? 25
              : infix && word.includes(term)
                ? 12
                : fuzzy && near(term, word)
                  ? 6
                  : 0;
        if (quality) best = Math.max(best, quality + weight);
      }
    }
    if (!best) return 0;
    score += best;
  }
  return score;
}

export type SearchResults = {
  events: EventItem[];
  organizations: string[];
  countries: string[];
  cities: Place[];
};

export function createSearch(data: CatalogSnapshot, languages: string[]) {
  const regions = languages.map(
    (lang) => new Intl.DisplayNames(lang, { type: "region" }),
  );
  const countries = new Map(
    data.cities.map((p) => [
      p.code,
      keywords(p.code, ...regions.map((r) => r.of(p.code))),
    ]),
  );
  const orgs = new Map(
    data.organizations.map((o) => [
      o.id,
      keywords(
        o.id,
        o.name,
        o.kind === "national" ? "Mensa" : "",
        o.country && countries.get(o.country)?.join(" "),
        o.id === "FB" ? "Far and Bright" : "",
        o.id === "US" ? "American Mensa USA" : "",
      ),
    ]),
  );
  const cities = new Map(
    data.cities.map((p) => [p.key, keywords(p.city, p.region)]),
  );
  const index = new Map(
    data.events.map((e) => {
      const place = e.place;
      const texts = Object.values(e.texts);
      return [
        e.id,
        [
          keywords(e.englishTitle, ...texts.map((t) => t.title)),
          keywords(
            e.venue,
            ...(e.program?.destinations ?? []),
            e.edition?.series,
            String(e.edition?.year ?? dateKey(e.start, e.zone).slice(0, 4)),
          ),
          place && e.locationKind === "city" ? cities.get(place.key)! : [],
          place ? countries.get(place.code)! : [],
          orgs.get(e.org)!,
          e.co ? orgs.get(e.co)! : [],
          keywords(e.tag, ...texts.map((t) => t.description)),
        ],
      ];
    }),
  );

  function find(query: string, candidates: EventItem[]): SearchResults {
    const terms = tokens(query);
    const hosts = new Set<string>(),
      availableCountries = new Set<string>(),
      locations = new Set<string>();
    for (const e of candidates) {
      hosts.add(e.org);
      if (e.co) hosts.add(e.co);
      if (e.place) availableCountries.add(e.place.code);
      if (e.locationKind === "city" && e.place) locations.add(e.place.key);
    }
    function rank<T>(
      list: T[],
      fields: (item: T) => string[][],
      priority: (item: T) => number = () => 0,
    ) {
      if (!terms.length) return list;
      return list
        .map((item) => ({ item, score: relevance(terms, fields(item)) }))
        .filter((row) => row.score > 0)
        .sort(
          (a, b) => b.score - a.score || priority(b.item) - priority(a.item),
        )
        .map((row) => row.item);
    }
    return {
      events: rank(
        candidates,
        (e) => index.get(e.id)!,
        (e) => Number(!!e.edition),
      ),
      organizations: rank([...hosts], (id) => [orgs.get(id)!]),
      countries: rank([...availableCountries], (code) => [
        countries.get(code)!,
      ]),
      cities: rank(
        data.cities.filter((p) => locations.has(p.key)),
        (p) => [cities.get(p.key)!, countries.get(p.code)!],
      ),
    };
  }
  return {
    find,
    matches: (e: EventItem, query: string) => {
      const terms = tokens(query);
      return !terms.length || relevance(terms, index.get(e.id) ?? []) > 0;
    },
  };
}
