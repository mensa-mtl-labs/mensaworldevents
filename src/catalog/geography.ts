import { geoContains } from "d3-geo";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-50m.json" with { type: "json" };

import { codes } from "./countryCodes.ts";
const topology = atlas as unknown as Parameters<typeof feature>[0];
const countries = feature(topology, topology.objects.countries);
export function countryAt(longitude: number, latitude: number) {
  if (countries.type !== "FeatureCollection") return;
  const match = countries.features.find(
    (f) => codes[Number(f.id)] && geoContains(f, [longitude, latitude]),
  );
  return match ? codes[Number(match.id)] : undefined;
}
