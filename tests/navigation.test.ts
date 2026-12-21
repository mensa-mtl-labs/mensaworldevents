import { test } from "node:test";
import assert from "node:assert/strict";
import {
  events,
  matches,
  dateKey,
  parseFilters,
} from "../src/catalog/catalog.ts";
test("shared links normalize reversed dates and reject invalid dates", () => {
  assert.deepEqual(parseFilters({ from: "2027-01-02", to: "2026-12-30" }), {
    from: "2026-12-30",
    to: "2027-01-02",
  });
  assert.deepEqual(parseFilters({ from: "2026-02-29", to: "2026-13-01" }), {});
});
test("direct links restore filters", () => {
  assert.deepEqual(
    parseFilters({
      cat: "0,1",
      q: "chess",
      from: "2026-09-11",
      org: "CZ",
      format: 0,
    }),
    { cat: "0,1", q: "chess", from: "2026-09-11", org: "CZ", format: "0" },
  );
  assert.deepEqual(
    parseFilters({
      cat: "constructor",
      duration: "999",
      view: "undefined",
      from: "hello",
      q: ["x"],
      token: "abc",
    }),
    {},
  );
});
test("events abroad can be found by organizer and host country", () => {
  const e = events.find((e) => e.format !== 1 && e.place?.code !== e.org)!;
  assert.ok(e);
  assert.ok(matches(e, { country: e.place!.code, org: e.org }, "UTC"));
});
test("time zones and midnight boundaries", () => {
  const start = Date.UTC(2026, 1, 1, 23),
    e = { ...events[2], start, end: start + 3600000 };
  assert.equal(dateKey(start, "Asia/Tokyo").slice(0, 10), "2026-02-02");
  assert.equal(matches(e, { from: "2026-02-02" }, "UTC"), false);
  assert.ok(matches(e, { from: "2026-02-02" }, "Asia/Tokyo"));
});
test("missing locations, radius filters, and replays", () => {
  const virtual = events.find((e) => e.format === 1 && !e.place)!;
  assert.equal(matches(virtual, { center: "FR", radius: "250" }, "UTC"), false);
  assert.ok(matches(events[0], { center: "AT", radius: "10" }, "UTC"));
  assert.deepEqual(
    new Set(events.filter((e) => e.video).map((e) => e.format)),
    new Set([0, 1, 2]),
  );
});
