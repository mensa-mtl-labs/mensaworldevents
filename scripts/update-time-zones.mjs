// Run from the repository root to refresh the offline city names and IANA identifiers.
import { writeFile, mkdir, readdir } from "node:fs/promises";
const tz = "eggert/tz/2026b";
const cldr = "unicode-org/cldr-json/48.0.0";
async function read(path) {
  const response = await fetch("https://raw.githubusercontent.com/" + path);
  if (!response.ok) throw new Error(path + " " + response.status);
  return response.text();
}
const locales = (
  await readdir(new URL("../src/i18n/locales/", import.meta.url))
)
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.slice(0, -5));
const [table, backward, license, bcp, meta, territories, ...translations] =
  await Promise.all([
    read(tz + "/zone.tab"),
    read(tz + "/backward"),
    read(cldr + "/LICENSE"),
    read(cldr + "/cldr-json/cldr-bcp47/bcp47/timezone.json"),
    read(cldr + "/cldr-json/cldr-core/supplemental/metaZones.json"),
    read(cldr + "/cldr-json/cldr-core/supplemental/territoryInfo.json"),
    ...locales.map((lang) =>
      read(
        cldr +
          "/cldr-json/cldr-dates-full/main/" +
          lang +
          "/timeZoneNames.json",
      ),
    ),
  ]);
const names = translations.map(
  (data, i) => JSON.parse(data).main[locales[i]].dates.timeZoneNames.zone,
);
const groups = Object.values(JSON.parse(bcp).keyword.u.tz)
  .filter((item) => item._alias)
  .map((item) => item._alias.split(" "));
// Prefer CLDR world representatives for metazones covering more territories.
const mappings = JSON.parse(meta).supplemental.metaZones.metazones.map(
  (item) => item.mapZone,
);
const golden = new Map(
  mappings
    .filter((m) => m._territory === "001")
    .map((m) => [
      m._type,
      mappings.filter((x) => x._other === m._other).length,
    ]),
);
const population = JSON.parse(territories).supplemental.territoryInfo;
const entries = {};
// zone.tab retains a country for each location even when several share a clock.
for (const line of table.split("\n")) {
  if (!line || line.startsWith("#")) continue;
  const [country, , id] = line.split("\t");
  const ids = groups.find((group) => group.includes(id)) ?? [id];
  const cities = names.map((data) => {
    for (const candidate of [id, ...ids]) {
      const name = candidate
        .split("/")
        .reduce((o, k) => o?.[k], data)?.exemplarCity;
      if (name) return name;
    }
    return null;
  });
  entries[id] = {
    country,
    population: Number(population[country]?._population) || 0,
    reference: ids.map((name) => golden.get(name)).find(Boolean),
    city: Object.fromEntries(
      locales.flatMap((lang, i) => (cities[i] ? [[lang, cities[i]]] : [])),
    ),
    aliases: [],
  };
}
for (const line of backward.split("\n")) {
  const [type, target, alias] = line.split(/\s+/);
  if (type !== "Link" || entries[alias] || !alias.includes("/")) continue;
  // CLDR retains the territory of legacy city names even when IANA links clocks across borders.
  const location =
    groups.find((group) => group.includes(alias))?.find((id) => entries[id]) ??
    target;
  entries[location]?.aliases.push(alias);
}
if (
  Object.keys(entries).length < 350 ||
  !Object.keys(entries["Asia/Tokyo"].city).length
)
  throw new Error("Incomplete time zone data");
const dir = "src/data/timeZones";
await mkdir(dir, { recursive: true });
await writeFile("public/unicode-LICENSE.txt", license.trimEnd() + "\n");
await writeFile(
  dir + "/zones.json",
  "{\n" +
    Object.entries(entries)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(
        ([id, row]) => "  " + JSON.stringify(id) + ": " + JSON.stringify(row),
      )
      .join(",\n") +
    "\n}\n",
);
console.log(Object.keys(entries).length, "IANA locations");
