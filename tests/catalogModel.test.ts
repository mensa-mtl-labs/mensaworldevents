import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogSchema } from "../src/catalog/catalogModel.ts";
import { createCatalog } from "../src/catalog/catalogIndex.ts";
import { snapshot } from "../src/data/demo/demoCatalog.ts";
import { majorIds } from "../src/catalog/editorial.ts";

test("the snapshot is portable and indexes work without the demo provider", () => {
  const data = catalogSchema.parse(JSON.parse(JSON.stringify(snapshot)));
  const catalog = createCatalog(data);
  assert.equal(catalog.event("mwe-102")?.source.kind, "official");
  assert.equal(catalog.event("mwe-231")?.source.kind, "mixed");
  assert.equal(catalog.event("mwe-143")?.source.kind, "fictional");
  assert.equal(catalog.event("mwe-232")?.source.kind, "provisional");
  assert.deepEqual(
    catalog.children("mwe-102").map((e) => e.id),
    ["mwe-233", "mwe-234", "mwe-235"],
  );
  assert.equal(catalog.children("mwe-113")[0].locationKind, "city");
  assert.equal(catalog.children("mwe-102")[0].locationKind, "country");
  assert.equal(catalog.organization("MY")?.kind, "national");
  assert.equal(catalog.organization("SIG")?.kind, "sig");
  assert.equal(catalog.organization("BO"), undefined);
  assert.deepEqual(
    catalog.select(data.events, majorIds).map((e) => e.id),
    majorIds,
  );
});
test("editions are grouped across hosts and years independently of child events", () => {
  const data = structuredClone(snapshot);
  const event = data.events.find((e) => e.id === "mwe-231")!;
  assert.equal(event.edition?.year, 2026);
  data.events.unshift({
    ...event,
    id: "future",
    org: "DE",
    edition: { series: "silvensa", year: 2027 },
    start: Date.parse("2027-12-28"),
    end: Date.parse("2028-01-02"),
  });
  assert.deepEqual(
    createCatalog(catalogSchema.parse(data))
      .editions("silvensa")
      .map((e) => e.id),
    ["mwe-231", "future"],
  );
});
test("reject malformed feeds before prerendering", () => {
  const invalid = (change: (s: typeof snapshot) => void) => {
    const data = structuredClone(snapshot);
    change(data);
    assert.equal(catalogSchema.safeParse(data).success, false);
  };
  invalid((s) => s.events.push(s.events[0]));
  invalid((s) => (s.events[0].end = s.events[0].start));
  invalid((s) => (s.events[0].zone = "Bad/Zone"));
  invalid((s) => (s.events[0].org = "XX"));
  invalid((s) => (s.events[0].parentId = "absent"));
  invalid((s) => {
    s.events[0].parentId = s.events[1].id;
    s.events[1].parentId = s.events[0].id;
  });
  invalid((s) => (s.events[0].edition = s.events[1].edition));
  invalid((s) => (s.events[0].edition!.year = 2030));
  invalid((s) => (s.events[0].start += 3600000));
  invalid((s) => (s.events[0].program!.to = "2027-08-03"));
  invalid((s) => (s.events[0].original = "missing"));
  invalid((s) => (s.events[1].program!.pricing!.rates[0].amount = -1));
  invalid((s) => (s.events[1].program!.agenda![0].date = "2027-02-29"));
  invalid((s) => (s.events[1].program!.tickets = "javascript:alert(1)"));
  invalid((s) => (s.events[0].place!.x = 220));
});
test("reject stale and repeated editorial IDs", () => {
  const catalog = createCatalog(snapshot);
  assert.throws(() => catalog.select(snapshot.events, ["missing"]));
  assert.throws(() =>
    catalog.select(snapshot.events, [majorIds[0], majorIds[0]]),
  );
});
