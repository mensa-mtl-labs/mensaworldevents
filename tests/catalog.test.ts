import { anchor } from "../src/data/demo/demoCatalog.ts";
import { test } from "node:test";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import {
  events,
  majorGatherings,
  visible,
  matches,
  places,
  day,
  cities,
  sites,
} from "../src/catalog/catalog.ts";
test("catalog counts and event integrity", () => {
  assert.equal(events.length, 135);
  assert.equal(new Set(events.map((e) => e.id)).size, 135);
  assert.equal(new Set(places.map((p) => p.code)).size, 22);
  assert.equal(new Set(cities.map((c) => c.key)).size, cities.length);
  assert.equal(new Set(events.map((e) => e.category)).size, 12);
  assert.deepEqual(
    [0, 1, 2].map((f) => events.filter((e) => e.format === f).length),
    [97, 25, 13],
  );
  for (const e of events)
    assert.ok(e.end > e.start && e.org && (e.format === 1 || e.place));
});
test("the schedule spans twelve months and supports multiple cities per national group", () => {
  const upcoming = events.filter((e) => e.start >= anchor);
  assert.equal(upcoming.length, 125);
  for (let i = 0; i < 12; i++) {
    const count = upcoming.filter(
      (e) => Math.floor((e.start - anchor) / (30 * day)) === i,
    ).length;
    assert.ok(count >= 6 && count <= 15, String(count));
  }
  assert.equal(upcoming.filter((e) => e.place?.continent === 1).length, 36);
  for (const code of ["DE", "US"]) {
    const group = upcoming.filter((e) => e.org === code);
    assert.ok(group.length >= 12);
    assert.ok(new Set(group.map((e) => e.place?.city)).size >= 3);
  }
  const nearby = upcoming.filter((e) =>
    matches(e, { center: "DE-MUC", radius: "25" }, "UTC"),
  );
  assert.ok(nearby.length && nearby.every((e) => e.place?.city === "Munich"));
});
test("Far and Bright trips have a departure city and no live registration", () => {
  const trips = events.filter((e) =>
    matches(e, { q: "Far and Bright" }, "UTC"),
  );
  assert.equal(sites.FB, "https://farandbright.org/");
  assert.deepEqual(
    trips.map((e) => e.place?.code),
    ["BO", "MN", "BT"],
  );
  for (const e of trips) {
    assert.ok(
      e.org === "FB" && e.category === 8 && e.format === 0 && !e.registration,
    );
    assert.ok(e.end - e.start >= 7 * day && e.end - e.start <= 10 * day);
  }
});
test("demo gatherings and illustrations", () => {
  const gatherings = events
    .filter((e) => e.category < 2)
    .sort((a, b) => a.start - b.start);
  assert.equal(gatherings.length, 10);
  for (const [i, e] of gatherings.entries()) {
    assert.equal(Object.keys(e.texts).length, 4);
    assert.equal(e.org, e.place?.code);
    assert.ok(!i || e.start > gatherings[i - 1].end);
  }
  for (const q of ["EMAG", "AMG", "GLAM"])
    assert.ok(events.some((e) => matches(e, { q, cat: "0" }, "UTC")));
  for (const { photo } of [...events, ...cities]) {
    assert.match(photo, /^[a-zA-Z0-9_-]+\.(jpg|png)$/);
    assert.ok(existsSync("public/activities/" + photo), photo);
  }
  const online = events.filter((e) => e.format === 1);
  assert.equal(
    new Set(online.map((e) => e.texts[e.original].title)).size,
    online.length,
  );
});
test("archive retention", () => {
  const end = Date.UTC(2025, 0, 1);
  assert.ok(visible({ end }, end + 364 * day));
  assert.ok(!visible({ end }, end + 365 * day));
  assert.ok(visible({ end, video: "link" }, end + 730 * day));
});
test("overlapping dates and co-hosting", () => {
  const e = events.find((e) => e.co && e.end - e.start > day)!;
  assert.ok(
    matches(
      e,
      { org: e.co, from: new Date(e.start + day).toISOString().slice(0, 10) },
      "UTC",
    ),
  );
  assert.ok(!matches(e, { to: "2000-01-01" }, "UTC"));
  assert.ok(matches(e, { org: e.org }, "UTC"));
});
test("published programs keep local dates, search destinations and link tours", () => {
  const [emag, amg] = events;
  assert.equal(emag.place?.city, "Villach");
  assert.ok(matches(emag, { q: "Ljubljana" }, "UTC"));
  assert.equal(amg.place?.city, "Putrajaya");
  const tours = events.filter((e) => e.parentId === amg.id);
  assert.equal(tours.length, 3);
  for (const zone of ["Pacific/Honolulu", "Pacific/Kiritimati"]) {
    const dayTour = tours[1];
    assert.ok(matches(dayTour, { from: "2027-10-10", to: "2027-10-10" }, zone));
    assert.ok(!matches(dayTour, { to: "2027-10-09" }, zone));
    assert.ok(!matches(dayTour, { from: "2027-10-11" }, zone));
    assert.ok(!matches(dayTour, { hour: "0" }, zone));
  }
  assert.equal(
    events.find((e) => e.place?.city === "Incheon")?.program?.booking,
    "unknown",
  );
});
test("major gatherings are curated independently of event categories", () => {
  const selection = majorGatherings(events);
  assert.deepEqual(
    selection.map((e) => e.id),
    ["mwe-102", "mwe-232", "mwe-231", "mwe-101", "mwe-108", "mwe-103"],
  );
  assert.equal(selection[4].place?.city, "Atlanta");
  assert.equal(selection[4].program?.from, "2027-06-30");
  assert.equal(selection[4].program?.to, "2027-07-04");
  for (const org of ["CA", "FR", "SE", "AU"])
    assert.ok(events.some((e) => e.org === org && e.category === 1));
});
test("the Canadian gala takes place within the national gathering", () => {
  const gala = events.find((e) => e.id === "mwe-143")!;
  const parent = events.find((e) => e.id === gala.parentId)!;
  assert.equal(parent.id, "mwe-113");
  assert.ok(gala.start >= parent.start && gala.end <= parent.end);
  assert.equal(gala.place?.key, parent.place?.key);
});
test("Fictional national and local sessions use their organizer's language", () => {
  const byId = (id: number) => events.find((e) => e.id === "mwe-" + id)!;
  for (const [id, code] of [
    [110, "de"],
    [111, "hi"],
    [117, "ja"],
    [129, "es"],
    [124, "sv"],
    [134, "fr"],
    [205, "ms"],
    [207, "ja"],
  ] as const) {
    const e = byId(id);
    assert.deepEqual(e.langs, [code], e.id);
    assert.ok(matches(e, { spoken: code }, "UTC"));
    assert.ok(!matches(e, { spoken: "en" }, "UTC"));
  }
  assert.deepEqual(byId(113).langs, ["fr", "en"]);
  assert.deepEqual(byId(103).langs, ["pt", "es", "en"]);
  assert.equal(byId(117).original, "ja");
  assert.ok(!byId(117).texts.en);
  assert.equal(byId(105).original, "en");
});
