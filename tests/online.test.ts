import test from "node:test";
import assert from "node:assert/strict";
import {
  onlineFilters,
  parseQuery,
  publicQuery,
} from "../src/navigation/paths.ts";

test("Online drops geographic and hidden criteria and keeps shareable controls", () => {
  const filters = parseQuery({
    city: "munich-de",
    radius: "25",
    country: "DE",
    format: "in-person",
    collection: "major-gatherings",
    language: "en,fr",
    hour: "evening",
    from: "2027-01-03",
    timezone: "Europe/Paris",
    q: "science",
    category: "games",
    page: "2",
  });
  assert.deepEqual(publicQuery(onlineFilters(filters, false)), {
    language: "en,fr",
    hour: "evening",
    from: "2027-01-03",
    timezone: "Europe/Paris",
    q: "science",
    category: "games",
    page: "2",
  });
});
test("Replays ignore scheduling and archive parameters", () => {
  assert.deepEqual(
    onlineFilters(
      {
        spoken: "fr",
        from: "2027-01-01",
        to: "2027-01-02",
        hour: "2",
        zone: "UTC",
        archive: "past",
        q: "math",
      },
      true,
    ),
    { spoken: "fr", q: "math" },
  );
});
test("Online and replays preserve multiple topics and ignore hidden format filters", () => {
  const filters = parseQuery({ format: "hybrid", category: "talks,games" });
  for (const replay of [true, false])
    assert.deepEqual(publicQuery(onlineFilters(filters, replay)), {
      category: "talks,games",
    });
});
test("page sizes are shared across lists and unsupported values are ignored", () => {
  for (const perPage of ["12", "24", "48", "96"]) {
    const q = { perPage, page: "2" };
    assert.deepEqual(publicQuery(onlineFilters(parseQuery(q), false)), q);
    assert.deepEqual(publicQuery(onlineFilters(parseQuery(q), true)), q);
  }
  assert.deepEqual(
    parseQuery({ perPage: "0", density: "yes", area: "yes" }),
    {},
  );
  assert.deepEqual(parseQuery({ perPage: "99999" }), {});
});
