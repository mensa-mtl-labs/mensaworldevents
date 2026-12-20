import { test } from "node:test";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import {
  events,
  visible,
  matches,
  places,
  day,
  anchor,
  cities,
  sites,
} from "../src/catalog.ts";
test("catalog counts and event integrity", () => {
  assert.equal(events.length, 130);
  assert.equal(new Set(events.map((e) => e.id)).size, 130);
  assert.equal(new Set(places.map((p) => p.code)).size, 20);
  assert.equal(new Set(cities.map((c) => c.key)).size, cities.length);
  assert.equal(new Set(events.map((e) => e.category)).size, 12);
  assert.deepEqual(
    [0, 1, 2].map((f) => events.filter((e) => e.format === f).length),
    [95, 25, 10],
  );
  for (const e of events)
    assert.ok(e.end > e.start && e.org && (e.format === 1 || e.place));
});
test("the schedule spans twelve months and supports multiple cities per national group", () => {
  const upcoming = events.filter((e) => e.start >= anchor);
  assert.equal(upcoming.length, 120);
  for (let i = 0; i < 12; i++) {
    const count = upcoming.filter(
      (e) => Math.floor((e.start - anchor) / (30 * day)) === i,
    ).length;
    assert.ok(count >= 6 && count <= 15, String(count));
  }
  assert.equal(upcoming.filter((e) => e.place?.continent === 1).length, 32);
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
  const gatherings = events.filter((e) => e.category < 2);
  assert.equal(gatherings.length, 9);
  for (const [i, e] of gatherings.entries()) {
    assert.equal(Object.keys(e.texts).length, 4);
    assert.equal(e.org, e.place?.code);
    assert.ok(!i || e.start > gatherings[i - 1].end);
  }
  for (const q of ["EMAG", "AMG", "GLAM"])
    assert.ok(events.some((e) => matches(e, { q, cat: "0" }, "UTC")));
  for (const e of events)
    if (typeof e.photo === "string")
      assert.ok(existsSync("public/activities/" + e.photo + ".jpg"));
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
