import type { CatalogSnapshot, EventItem } from "./catalogModel.ts";

export function createCatalog(data: CatalogSnapshot) {
  const byId = new Map(data.events.map((e) => [e.id, e]));
  const orgs = new Map(data.organizations.map((o) => [o.id, o]));
  const children = new Map<string, EventItem[]>(),
    editions = new Map<string, EventItem[]>();
  function append(
    index: Map<string, EventItem[]>,
    key: string,
    event: EventItem,
  ) {
    const group = index.get(key);
    if (group) group.push(event);
    else index.set(key, [event]);
  }
  for (const event of [...data.events].sort((a, b) => a.start - b.start)) {
    if (event.parentId) append(children, event.parentId, event);
    if (event.edition) append(editions, event.edition.series, event);
  }
  return {
    event: (id: string) => byId.get(id),
    organization: (id: string) => orgs.get(id),
    children: (id: string) => children.get(id) ?? [],
    editions: (series: string) => editions.get(series) ?? [],
    select(items: EventItem[], ids: readonly string[]) {
      const available = new Map(items.map((e) => [e.id, e]));
      const seen = new Set<string>();
      return ids.flatMap((id) => {
        if (!byId.has(id) || seen.has(id))
          throw Error("Unknown or duplicate editorial event " + id);
        seen.add(id);
        const item = available.get(id);
        return item ? [item] : [];
      });
    },
  };
}
