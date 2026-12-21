import {
  day,
  matches,
  search,
  type Filters,
  type EventItem,
} from "./catalog.ts";
export function similarEvents(
  event: EventItem,
  pool: EventItem[],
  now: number,
) {
  function score(e: EventItem) {
    return (
      6 * Number(e.category === event.category) +
      3 * Number(e.langs.some((l) => event.langs.includes(l))) +
      2 * Number(e.format === event.format) +
      Number(e.org === event.org) +
      Number(!!e.place && e.place.code === event.place?.code) +
      1 / (1 + Math.abs(e.start - event.start) / day)
    );
  }
  return pool
    .filter(
      (e) =>
        e.end > now &&
        e.id !== event.id &&
        !e.parentId &&
        e.id !== event.parentId &&
        (!event.edition || e.edition?.series !== event.edition.series),
    )
    .map((e) => ({ e, score: score(e) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.e);
}
export function suggestions(
  items: EventItem[],
  f: Filters,
  zone: string,
  gps?: { x: number; y: number },
) {
  const groups = [
    ["from", "to"],
    ["days"],
    ["hour"],
    ["spoken"],
    ["country"],
    ["center", "radius"],
    ["continent"],
    ["price"],
    ["cat"],
    ["org"],
    ["format"],
    ["q"],
    ["duration"],
    ["tag"],
  ];
  return groups
    .flatMap((keys) => {
      const active = keys.filter((k) => f[k]);
      if (!active.length) return [];
      const patch: Filters = Object.fromEntries(
        active.map((k) => [k, undefined]),
      );
      const options = items.filter((e) =>
        matches(e, { ...f, ...patch, q: undefined }, zone, gps),
      );
      const count = search.find(keys.includes("q") ? "" : (f.q ?? ""), options)
        .events.length;
      return count ? [{ patch, active, count }] : [];
    })
    .slice(0, 3);
}
