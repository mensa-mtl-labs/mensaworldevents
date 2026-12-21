import { test } from "node:test";
import assert from "node:assert/strict";
import { events, matches, search } from "../src/catalog/catalog.ts";

test("search combines words across fields in either order and ranks the main event first", () => {
  for (const [query, id] of [
    ["AMG Malaysia", "mwe-102"],
    ["Malaysia AMG", "mwe-102"],
    ["EMAG Villach", "mwe-101"],
    ["IBD Korea", "mwe-232"],
    ["villach emag 2027", "mwe-101"],
  ]) {
    assert.equal(search.find(query, events).events[0]?.id, id, query);
  }
  assert.equal(search.find("AMG Germany", events).events.length, 0);
  assert.ok(matches(events[1], { q: "AMG Malaysia" }, "UTC"));
  assert.ok(!matches(events[1], { q: "AMG Malaysia", country: "DE" }, "UTC"));
});
test("country names, accented cities, aliases, and spelling errors work across locales", () => {
  for (const q of [
    "Malaysia",
    "Malaisie",
    "马来西亚",
    "ماليزيا",
    "Malysia",
    "Malaysai",
    "Putraj",
    "Putrajyaa",
  ]) {
    assert.ok(
      search.find(q, events).events.some((e) => e.id === "mwe-102"),
      q,
    );
  }
  assert.deepEqual(
    search.find("montreal", events).events,
    search.find("Montréal", events).events,
  );
  assert.equal(search.find("Mensa Germany", events).organizations[0], "DE");
  assert.equal(search.find("Allemagne Mensa", events).organizations[0], "DE");
  assert.equal(search.find("Far and Bright", events).organizations[0], "FB");
  assert.equal(search.find("AMG", events).events.length, 4);
  assert.deepEqual(search.find("   ", events).events, events);
});
test("suggestions respect the candidate set and distinguish countries from cities", () => {
  const results = search.find("Malaysia", [events[1]]);
  assert.deepEqual(results.events, [events[1]]);
  assert.deepEqual(results.organizations, ["MY"]);
  assert.deepEqual(results.countries, ["MY"]);
  assert.deepEqual(
    results.cities.map((c) => c.key),
    ["MY-PUT"],
  );
  assert.deepEqual(search.find("Malaysia", []).cities, []);
  const trip = events.find((e) => e.id === "mwe-234")!;
  assert.deepEqual(search.find("Malaysia", [trip]).cities, []);
  assert.equal(search.find("Putrajaya", [trip]).events.length, 0);
});
test("acronyms do not match inside unrelated words and main events win ties", () => {
  const ordered = events.toSorted((a, b) => a.start - b.start);
  assert.deepEqual(
    search.find("EMAG", ordered).events.map((e) => e.id),
    ["mwe-101"],
  );
  assert.equal(search.find("EMAG", ordered).organizations.length, 0);
  assert.equal(search.find("Malaysia", ordered).events[0].id, "mwe-102");
  assert.equal(search.find("AMG", ordered).events[0].id, "mwe-102");
});
