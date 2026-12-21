import {
  geoNaturalEarth1,
  geoArea,
  geoCentroid,
  geoOrthographic,
  geoDistance,
} from "d3-geo";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-110m.json" with { type: "json" };
import { cities } from "./catalog.ts";
import { codes } from "./countryCodes.ts";

// The map uses an 800 × 450 SVG, irrespective of the CSS layout.
const topology = atlas as unknown as Parameters<typeof feature>[0];
export const earth = feature(topology, topology.objects.countries);
export const flatProjection = (meridian: number) =>
  geoNaturalEarth1()
    .rotate([-meridian, 0])
    .fitExtent(
      [
        [8, 10],
        [792, 440],
      ],
      { type: "Sphere" },
    );
export const globeProjection = (lng: number, lat: number) =>
  geoOrthographic().rotate([-lng, -lat]).scale(211).translate([400, 225]);
type Point = [number, number];
function footprint(selected: Set<string>) {
  const points: Point[] = cities
    .filter((c) => selected.has(c.code))
    .map((c) => [c.x, c.y]);
  // Keep outlying territories from shrinking the mainland. Always include all catalog cities.
  if (earth.type === "FeatureCollection")
    for (const shape of earth.features) {
      if (!selected.has(codes[Number(shape.id)])) continue;
      const g = shape.geometry;
      if (g.type !== "Polygon" && g.type !== "MultiPolygon") continue;
      const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      const areas = polygons.map((coordinates) =>
        geoArea({ type: "Polygon", coordinates }),
      );
      const largest = Math.max(...areas);
      const mainland = geoCentroid({
        type: "Polygon",
        coordinates: polygons[areas.indexOf(largest)],
      });
      polygons.forEach((polygon, i) => {
        if (
          areas[i] >= largest * 0.05 &&
          geoDistance(
            mainland,
            geoCentroid({ type: "Polygon", coordinates: polygon }),
          ) <
            Math.PI / 10
        )
          for (const [x, y] of polygon[0]) points.push([x, y]);
      });
    }
  return points;
}

export function countryViewport(country: string, globe: boolean) {
  const points = footprint(new Set(country.split(",")));
  if (!points.length) return { lng: 0, lat: globe ? 17 : 0, zoom: 1, globe };
  // Cut the map in the widest empty longitude gap, including across the date line.
  const xs = points.map((p) => p[0]).sort((a, b) => a - b);
  let gap = -1,
    lng = 0;
  xs.forEach((x, i) => {
    const next = xs[i + 1] ?? xs[0] + 360;
    if (next - x > gap) {
      gap = next - x;
      lng = ((x + gap / 2 + 360) % 360) - 180;
    }
  });
  const flat = flatProjection(lng);
  const ys = points.map((p) => flat(p)![1]);
  const lat = flat.invert!([400, (Math.min(...ys) + Math.max(...ys)) / 2])![1];
  if (globe && points.some((p) => geoDistance([lng, lat], p) > Math.PI / 2))
    globe = false;
  const projection = globe ? globeProjection(lng, lat) : flat;
  const [, cy] = projection([lng, lat])!;
  let zoom = 18;
  for (const p of points) {
    const [x, y] = projection(p)!;
    zoom = Math.min(zoom, 350 / Math.abs(x - 400), 175 / Math.abs(y - cy));
  }
  return { lng, lat, globe, zoom: Math.max(1, zoom) };
}
