import { parseQuery, publicQuery } from "../src/navigation/paths.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  offsetGroups,
  zoneOptions,
  matchingZones,
  resolveZone,
  offsetLabel,
} from "../src/i18n/timeZones.ts";
test("Time zone search supports localized countries, cities and IANA aliases", () => {
  const fr = zoneOptions("fr");
  const find = (text: string) => matchingZones(fr, text).map((o) => o.id);
  assert.deepEqual(find("Japon"), ["Asia/Tokyo"]);
  assert.ok(find("canada montreal").includes("America/Toronto"));
  assert.ok(find("États-Unis new york").includes("America/New_York"));
  assert.ok(
    find("argentine buenos aires").includes("America/Argentina/Buenos_Aires"),
  );
  assert.ok(find("munich").includes("Europe/Berlin"));
  assert.equal(
    resolveZone("America/Buenos_Aires"),
    "America/Argentina/Buenos_Aires",
  );
  assert.equal(
    matchingZones(zoneOptions("zh"), "日本 东京")[0].id,
    "Asia/Tokyo",
  );
  assert.equal(matchingZones(zoneOptions("ar"), "باريس")[0].id, "Europe/Paris");
});
test("Offsets use the requested instant and handle fractional hours", () => {
  const winter = Date.parse("2027-01-01T12:00Z");
  assert.equal(offsetLabel("Europe/Paris", winter), "UTC+01:00");
  assert.equal(
    offsetLabel("Europe/Paris", Date.parse("2027-07-01T12:00Z")),
    "UTC+02:00",
  );
  assert.equal(offsetLabel("Asia/Kathmandu", winter), "UTC+05:45");
  assert.equal(offsetLabel("UTC", winter), "UTC+00:00");
});
test("Offset groups are compact, numerically ordered and retain distinct seasonal rules", () => {
  const zones = zoneOptions("en");
  const winter = offsetGroups(zones, Date.parse("2027-01-15T12:00Z"));
  assert.ok(winter.length < 45);
  assert.equal(winter.flatMap((g) => g.zones).length, zones.length);
  const labels = winter.map((g) => g.offset);
  const sample = [
    "UTC-10:00",
    "UTC-03:30",
    "UTC+00:00",
    "UTC+05:30",
    "UTC+05:45",
    "UTC+10:00",
  ];
  assert.deepEqual(
    labels.filter((label) => sample.includes(label)),
    sample,
  );
  const group = (groups: typeof winter, id: string) =>
    groups.find((g) => g.zones.some((o) => o.id === id))!.offset;
  assert.equal(group(winter, "Europe/Paris"), group(winter, "Africa/Lagos"));
  const summer = offsetGroups(zones, Date.parse("2027-07-15T12:00Z"));
  assert.notEqual(group(summer, "Europe/Paris"), group(summer, "Africa/Lagos"));
});
test("A manual offset round trips through links and stays fixed across seasons", () => {
  for (const zone of ["+01:00", "-03:30", "+05:45", "+00:00"]) {
    const params = new URLSearchParams(publicQuery({ zone }));
    const resolved = resolveZone(
      parseQuery(Object.fromEntries(new URLSearchParams(params.toString())))
        .zone,
    );
    assert.equal(resolved, zone);
    for (const month of ["01", "07"])
      assert.equal(
        offsetLabel(resolved, Date.parse("2027-" + month + "-01T12:00Z")),
        "UTC" + zone,
      );
  }
  assert.equal(parseQuery({ timezone: "+07:65" }).zone, undefined);
});
