import test from "node:test";
import assert from "node:assert/strict";
import { countryViewport, flatProjection } from "../src/catalog/mapFit.ts";
import { cities } from "../src/catalog/catalog.ts";
test("country framing keeps cities visible and zooms in on nearby countries", () => {
  for (const codes of [
    "DE",
    "JP",
    "DE,FR",
    "US,JP",
    "AU,NZ",
    "CA,DE,JP",
    "SG",
    "US",
  ]) {
    const { zoom, lat, lng } = countryViewport(codes, false);
    const project = flatProjection(lng);
    const [, cy] = project([lng, lat])!;
    for (const city of cities.filter((c) =>
      codes.split(",").includes(c.code),
    )) {
      const [x, y] = project([city.x, city.y])!;
      assert.ok(
        Math.abs((x - 400) * zoom) < 390 && Math.abs((y - cy) * zoom) < 220,
        codes + " " + city.city,
      );
    }
  }
  assert.ok(countryViewport("DE", false).zoom > 5);
  assert.ok(countryViewport("DE,FR", false).zoom > 3);
  assert.deepEqual(
    countryViewport("FR,DE", false),
    countryViewport("DE,FR", false),
  );
  assert.ok(countryViewport("DE", true).zoom > 2);
});
