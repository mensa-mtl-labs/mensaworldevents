import { countryAt } from "../src/catalog/geography.ts";
import { similarEvents, suggestions } from "../src/catalog/discovery.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { events, matches, organizers } from "../src/catalog/catalog.ts";
import {
  publicQuery,
  parseQuery,
  onlineFilters,
} from "../src/navigation/paths.ts";
test("shared criteria round-trip across browse pages", () => {
  const f = { days: "sat,sun", price: "free", spoken: "en,fr", org: "DE" };
  assert.deepEqual(onlineFilters(parseQuery(publicQuery(f)), false), f);
  assert.deepEqual(parseQuery({ days: "sunday", price: "cheap" }), {});
});
test("weekdays intersect the selected date interval in local time", () => {
  const e = {
    ...events[0],
    allDay: false,
    start: Date.parse("2027-01-01T23:00Z"),
    end: Date.parse("2027-01-03T00:00Z"),
  };
  assert.equal(matches(e, { days: "sun" }, "UTC"), false);
  assert.equal(matches(e, { days: "sun" }, "Asia/Tokyo"), true);
  assert.equal(matches(e, { days: "fri", from: "2027-01-02" }, "UTC"), false);
});
test("missing prices are never free and featured events belong to the host", () => {
  assert.equal(
    matches(
      events.find((e) => e.id === "mwe-101")!,
      { price: "free" },
      "UTC",
    ),
    false,
  );
  assert.ok(events.some((e) => e.price === "paid"));
  assert.equal(events.find((e) => e.id === "mwe-102")?.price, "paid");
  const featured = organizers.filter((o) => o.featuredEventId);
  assert.ok(featured.length);
  for (const host of featured)
    assert.ok(
      events.some(
        (e) =>
          e.id === host.featuredEventId &&
          (e.org === host.id || e.co === host.id),
      ),
    );
});
test("country lookup works offline and leaves unsupported locations unset", () => {
  assert.equal(countryAt(13.4, 52.5), "DE");
  assert.equal(countryAt(-73.57, 45.5), "CA");
  assert.equal(countryAt(0, 0), undefined);
});
test("relaxing criteria reports exact counts and preserves other filters", () => {
  const sample = events
    .filter((e) => e.price === "free" && e.langs.length)
    .slice(0, 5);
  const f = { price: "paid", spoken: sample[0].langs[0] };
  const [suggestion] = suggestions(sample, f, "UTC");
  assert.deepEqual(suggestion.active, ["price"]);
  assert.equal(
    sample.filter((e) => matches(e, { ...f, ...suggestion.patch }, "UTC"))
      .length,
    suggestion.count,
  );
});
test("suggestions skip the same series, past events, and subevents", () => {
  const event = events.find((e) => e.edition)!;
  const choice = similarEvents(event, events, event.start);
  assert.equal(choice.length, 3);
  assert.ok(
    choice.every(
      (e) =>
        e.end > event.start &&
        !e.parentId &&
        e.edition?.series !== event.edition?.series,
    ),
  );
});
