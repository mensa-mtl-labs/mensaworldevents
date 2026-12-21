import { test } from "node:test";
import assert from "node:assert/strict";
import { events, day } from "../src/catalog/catalog.ts";
import {
  eventPath,
  periodPath,
  resolvePage,
  parseQuery,
  publicQuery,
  staticPaths,
  overlaps,
  redirectPath,
} from "../src/navigation/paths.ts";

test("Silvensa spans both years under one start-year permalink", () => {
  const e = events.find((e) => e.org === "NO")!;
  assert.equal(eventPath(e), "/events/2026/silvensa");
  for (const period of [
    "2026",
    "2027",
    "2026/12",
    "2027/01",
    "2026/12/28",
    "2027/01/01",
  ]) {
    const page = resolvePage("/events/" + period);
    assert.ok(page.period && overlaps(e, page.period));
  }
  assert.ok(!overlaps(e, resolvePage("/events/2027/01/02").period!));
});
test("local dates and exclusive midnight determine the archive depth", () => {
  const start = Date.parse("2027-01-30T23:00Z");
  const e = { ...events[0], start, end: start + day, zone: "Europe/Oslo" };
  assert.equal(periodPath(e), "/events/2027/01/31");
  assert.equal(periodPath({ ...e, end: e.end + 1 }), "/events/2027");
  assert.equal(periodPath({ ...e, start: start - day }), "/events/2027/01");
  assert.equal(resolvePage("/events/2027/02/29").view, "missing");
});
test("every permalink resolves to exactly one event and has static parents", () => {
  const paths = staticPaths();
  assert.equal(new Set(paths).size, paths.length);
  for (const e of events) {
    let path = eventPath(e);
    assert.equal(resolvePage(path + "/").id, e.id);
    while (path) {
      assert.ok(paths.includes(path), path);
      path = path.slice(0, path.lastIndexOf("/"));
    }
  }
  assert.equal(resolvePage("/organizations/far-and-bright").profile, "FB");
  assert.equal(resolvePage("/countries/germany").country, "DE");
  assert.equal(resolvePage("/categories/games").cat, "4");
});
test("readable filters round-trip without legacy view or id parameters", () => {
  const q = {
    country: "DE,US",
    language: "de,en",
    format: "in-person",
    category: "games",
    organization: "mensa-germany",
    city: "munich-de",
    radius: "100",
  };
  const f = parseQuery({ ...q, view: "map", id: "mwe-101" });
  assert.equal(f.cat, "4");
  assert.equal(f.center, "DE-MUC");
  assert.equal(f.org, "DE");
  assert.deepEqual(publicQuery(f), q);
  assert.equal(redirectPath("//outside.test/"), "/");
  assert.equal(redirectPath("/in-person?country=DE"), "/in-person?country=DE");
});
