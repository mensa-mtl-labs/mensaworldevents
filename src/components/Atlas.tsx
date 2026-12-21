import { codes } from "../catalog/countryCodes";
import { useEffect, useState, useRef, useMemo, type ReactNode } from "react";
import { geoPath, geoOrthographic, geoGraticule10, geoCircle } from "d3-geo";
import {
  countryViewport,
  flatProjection,
  globeProjection,
  earth,
} from "../catalog/mapFit";
import {
  Plus,
  Minus,
  Globe2,
  Map as MapIcon,
  MapPin,
  Radio,
  X,
} from "lucide-react";
import { type Filters, type EventItem } from "../catalog/catalog";
import { useText } from "../i18n/useText";
const grid = geoGraticule10();

const pins = [
  [14, 50],
  [136, 35],
  [18, -34],
  [-74, 40],
  [103, 1],
  [2, 49],
  [-43, -22],
  [77, 21],
];
export function Globe() {
  const projection = geoOrthographic()
    .rotate([-24, -27, -14])
    .scale(237)
    .translate([250, 250]);
  const draw = geoPath(projection);
  return (
    <svg aria-hidden className="globe" viewBox="0 0 500 500">
      <defs>
        <pattern
          id="dots"
          width="4.3"
          height="4.3"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.25" fill="currentColor" />
        </pattern>
        <radialGradient id="ocean" cx=".28" cy=".24" r=".8">
          <stop stopColor="currentColor" stopOpacity=".14" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle
        cx="250"
        cy="250"
        r="237"
        fill="url(#ocean)"
        stroke="currentColor"
        opacity=".8"
      />
      <path
        d={draw(grid) || ""}
        fill="none"
        stroke="currentColor"
        opacity=".24"
        strokeWidth=".65"
      />
      <path d={draw(earth) || ""} fill="url(#dots)" opacity=".8" />
      {pins.map(([x, y], i) => {
        const [cx, cy] = projection([x, y])!,
          [a, b] = projection(pins[(i + 3) % pins.length] as [number, number])!;
        return (
          <g key={i} fill="currentColor">
            <path
              d={`M${cx},${cy} Q${(a + cx) / 2},${Math.min(cy, b) - 95} ${a},${b}`}
              fill="none"
              stroke="currentColor"
              strokeWidth=".9"
              opacity=".68"
            />
            <circle cx={cx} cy={cy} r="9" opacity=".25" />
            <circle cx={cx} cy={cy} r="3.6" />
          </g>
        );
      })}
    </svg>
  );
}
type Props = {
  items: EventItem[];

  state?: Filters;
  update?: (patch: Filters) => void;
  fallback?: ReactNode;
  center?: { x: number; y: number };
  radius?: number;
} & (
  | { mini: true; renderEvents?: never; showOnline?: never }
  | {
      mini?: false;
      renderEvents: (group: EventItem[]) => ReactNode;
      showOnline: () => void;
    }
);
export function Atlas({
  items,
  renderEvents,
  showOnline,
  mini,
  fallback,
  center,
  radius,
  state = {},
  update = () => {},
}: Props) {
  const { t } = useText();
  const [preview, setPreview] = useState<[number, number]>();
  const [miniZoom, setMiniZoom] = useState(3);
  const frame = useRef<HTMLDivElement>(null);
  const fit = useMemo(
    () =>
      countryViewport(
        mini ? "" : (state.country ?? ""),
        state.projection === "globe",
      ),
    [state.country, state.projection, mini],
  );
  const globe =
    fit.globe ||
    (state.projection === "globe" && (!!state.zoom || !!state.lng));
  const selected = state.marker || "";
  const select = (key: string) => update({ marker: key || undefined });

  const zoom = mini
    ? miniZoom
    : Math.min(48, Math.max(1, Number(state.zoom ?? fit.zoom)));
  const [lng, lat] = preview || [
    Math.max(-180, Math.min(180, Number(state.lng ?? fit.lng))),
    Math.max(-90, Math.min(90, Number(state.lat ?? fit.lat))),
  ];

  const selection = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const clearSelection = () => {
    select("");
    trigger.current?.focus();
  };
  function choosePin(button: HTMLButtonElement, key: string) {
    if (mini) {
      scale(1.6);
      return;
    }
    trigger.current = button;
    if (selected === key) {
      clearSelection();
      return;
    }
    select(key);
    requestAnimationFrame(() => {
      const section = selection.current;
      if (!section) return;
      section.focus({ preventScroll: true });
      const top = section.getBoundingClientRect().top;

      const space = window.innerHeight - top;
      if (space < 320)
        window.scrollBy({
          top: Math.min(360, window.innerHeight * 0.55) - space,
        });
    });
  }
  const drag = useRef<number[]>([]);
  const projection = useMemo(
    () => (globe ? globeProjection(lng, lat) : flatProjection(fit.lng)),
    [globe, lng, lat, fit.lng],
  );
  const draw = geoPath(projection);
  const outlines = useMemo(
    () => ({ world: draw(earth) || "", grid: draw(grid) || "" }),
    [projection],
  );
  const highlighted = useMemo(() => {
    if (!state.country || earth.type !== "FeatureCollection") return "";
    const countries = state.country.split(",");
    return earth.features
      .filter((shape) => countries.includes(codes[Number(shape.id)]))
      .map((shape) => draw(shape))
      .join(" ");
  }, [projection, state.country]);
  const pos = (e: EventItem) => projection([e.place!.x, e.place!.y])!;
  const origin = mini && items[0]?.place ? pos(items[0]) : [400, 225];
  const focus = projection([lng, lat])!;
  const pan =
    mini || globe ? [0, 0] : [(400 - focus[0]) * zoom, (225 - focus[1]) * zoom];
  const tx = 400 + pan[0] - zoom * origin[0],
    ty = 225 + pan[1] - zoom * origin[1];
  const coords = (e: EventItem) => {
    const [x, y] = pos(e);
    return [x * zoom + tx, y * zoom + ty];
  };
  const onFace = (e: EventItem) =>
    !globe || !!draw({ type: "Point", coordinates: [e.place!.x, e.place!.y] });
  const inView = (e: EventItem) => {
    if (!e.place) return true;
    const [x, y] = coords(e);
    return onFace(e) && x >= 0 && x <= 800 && y >= 0 && y <= 450;
  };
  const groups = new Map<string, EventItem[]>();
  items.forEach((e) => {
    if (
      !e.place ||
      e.locationKind === "country" ||
      e.format === 1 ||
      !inView(e)
    )
      return;
    const key = e.place.key;
    groups.set(key, [...(groups.get(key) || []), e]);
  });
  function scale(delta: number) {
    const z = Math.max(1, Math.min(48, zoom * delta));
    if (mini) setMiniZoom(z);
    else
      update({
        projection: globe ? "globe" : undefined,
        zoom: z === 1 && !state.country ? undefined : String(+z.toFixed(5)),
        marker: undefined,
        ...(z === 1 && !state.country
          ? { lat: undefined, lng: undefined }
          : {}),
      });
  }
  useEffect(() => {
    const el = frame.current;
    if (!el || mini) return;
    function wheel(e: WheelEvent) {
      if (
        e.ctrlKey ||
        !e.deltaY ||
        (zoom <= 1 && e.deltaY > 0) ||
        (zoom >= 48 && e.deltaY < 0)
      )
        return;
      e.preventDefault();
      scale(Math.exp(-Math.sign(e.deltaY) * 0.18));
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom, mini, update, state.country]);
  const clusters: EventItem[][] = [];
  for (const entries of groups.values()) {
    const [x, y] = coords(entries[0]);
    const nearby = clusters.find((g) => {
      const [a, b] = coords(g[0]);
      return Math.hypot(a - x, b - y) < (innerWidth < 700 ? 58 : 32);
    });
    if (nearby) nearby.push(...entries);
    else clusters.push([...entries]);
  }
  const pinKey = (g: EventItem[]) =>
    [...new Set(g.map((e) => e.place!.key))].join(",");
  const cities = (g: EventItem[]) =>
    [...new Set(g.map((e) => e.place!.city))].join(", ");
  const group = clusters.find((g) => pinKey(g) === selected);

  return (
    <div className={mini ? "mini" : "atlas"}>
      {!mini && (
        <div className="toolbar">
          <button
            aria-label={t(globe ? "flatMap" : "globe")}
            onClick={() => {
              update({
                marker: undefined,
                projection: globe ? undefined : "globe",
                zoom:
                  !globe &&
                  state.country &&
                  !countryViewport(state.country, true).globe
                    ? "1"
                    : undefined,
                lat: undefined,
                lng: undefined,
              });
            }}
          >
            {globe ? <MapIcon /> : <Globe2 />}
          </button>

          {state.country && (
            <button
              onClick={() =>
                update({
                  zoom: undefined,
                  lat: undefined,
                  lng: undefined,
                  marker: undefined,
                })
              }
            >
              {t("fitCountries")}
            </button>
          )}
        </div>
      )}
      <div
        ref={frame}
        className="mapframe"
        data-zoom={zoom}
        data-lng={lng}
        data-lat={lat}
      >
        <svg
          viewBox="0 0 800 450"
          className="earth"
          onPointerDown={(e) => {
            if (mini) return;
            drag.current = [e.clientX, e.clientY, ...focus, lng, lat];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const [x, y, a, b, startLng, startLat] = drag.current;
            const k = 800 / e.currentTarget.clientWidth / zoom;
            const dx = (e.clientX - x) * k,
              dy = (e.clientY - y) * k;
            const center = globe
              ? [startLng - dx / 4, startLat + dy / 4]
              : projection.invert?.([a - dx, b - dy]);
            if (center && center.every(Number.isFinite))
              setPreview([
                ((center[0] + 540) % 360) - 180,
                Math.max(-90, Math.min(90, center[1])),
              ]);
          }}
          onLostPointerCapture={() => {
            if (preview) {
              update({
                projection: globe ? "globe" : undefined,
                lng: String(+preview[0].toFixed(5)),
                lat: String(+preview[1].toFixed(5)),
              });
              setPreview(undefined);
            }
          }}
        >
          <g transform={`translate(${tx} ${ty}) scale(${zoom})`}>
            <path
              d={outlines.grid}
              fill="none"
              stroke="currentColor"
              strokeOpacity=".12"
              strokeWidth={0.5 / zoom}
            />
            <path
              d={outlines.world}
              fill="var(--land)"
              stroke="var(--bg)"
              strokeWidth={0.6 / zoom}
            />
            {highlighted && (
              <path
                d={highlighted}
                stroke="var(--brand)"
                strokeWidth={1.4 / zoom}
                fill="var(--brand)"
                fillOpacity=".16"
              />
            )}
            {center && radius && (
              <path
                d={
                  draw(
                    geoCircle()
                      .center([center.x, center.y])
                      .radius(radius / 111)(),
                  ) || ""
                }
                stroke="var(--brand)"
                fill="var(--brand)"
                fillOpacity=".25"
                strokeWidth={1 / zoom}
              />
            )}
          </g>
        </svg>
        {clusters.map((g) => {
          const key = pinKey(g);
          const [x, y] = coords(g[0]);
          return (
            <button
              key={key}
              className={key === selected ? "pin chosen" : "pin"}
              aria-label={cities(g) + " " + g.length}
              aria-pressed={mini ? undefined : selected === key}
              style={{
                left: x / 8 + "%",
                top: y / 4.5 + "%",
                background:
                  g.length > 1 ? "" : `hsl(${g[0].category * 30} 75% 73%)`,
              }}
              onClick={(ev) => choosePin(ev.currentTarget, key)}
            >
              {g.length > 1 ? g.length : <MapPin />}
            </button>
          );
        })}
        <div className="zoom">
          <button
            aria-label={t("zoomIn")}
            disabled={zoom >= 48}
            onClick={() => scale(1.7)}
          >
            <Plus />
          </button>
          <button
            aria-label={t("zoomOut")}
            disabled={zoom <= 1}
            onClick={() => scale(1 / 1.7)}
          >
            <Minus />
          </button>
        </div>
        {!mini && (
          <button className="floating" onClick={showOnline}>
            <Radio />
            {t("online")}
          </button>
        )}
      </div>
      {!mini && !group && fallback}
      {!mini && group && (
        <section
          className="pinEvents"
          tabIndex={-1}
          ref={selection}
          aria-labelledby="selected-location"
          onKeyDown={(e) => {
            if (e.key === "Escape") clearSelection();
          }}
        >
          <div className="sectionTitle">
            <h2 id="selected-location">
              {cities(group)} <span>({group.length})</span>
            </h2>
            <button className="dismiss" onClick={clearSelection}>
              <X />
              {t("close")}
            </button>
          </div>
          {renderEvents(group)}
        </section>
      )}
    </div>
  );
}
