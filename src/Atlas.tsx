import { useState, useRef, useMemo, type ReactNode } from "react";
import {
  geoNaturalEarth1,
  geoPath,
  geoOrthographic,
  geoGraticule10,
  geoCircle,
} from "d3-geo";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-110m.json";
import {
  Plus,
  Minus,
  Globe2,
  Maximize,
  Layers,
  Map as MapIcon,
  MapPin,
  LocateFixed,
  Radio,
  X,
} from "lucide-react";
import { type EventItem } from "./catalog";
import { useText } from "./i18n";
// JSON imports widen the discriminants of the bundled TopoJSON geometry.
const topology = atlas as unknown as Parameters<typeof feature>[0];
const earth = feature(topology, topology.objects.countries);
const grid = geoGraticule10();
const sphere = { type: "Sphere" } as const;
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

  locate?: () => void;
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
  locate,
  center,
  radius,
}: Props) {
  const { t } = useText();
  const [rotation, rotate] = useState(0),
    [globe, setGlobe] = useState(false),
    [heat, heatmap] = useState(false),
    [virtual, layer] = useState(false);
  const remoteOnly = items.every((e) => e.format === 1);
  const showRemote = virtual || remoteOnly;
  const [zoom, setZoom] = useState(mini ? 3 : 1),
    [pan, setPan] = useState([0, 0]),
    [area, limit] = useState(false),
    [selected, select] = useState("");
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
      const scrollBox =
        document.fullscreenElement === box.current ? box.current : window;
      const space = window.innerHeight - top;
      if (space < 320)
        scrollBox?.scrollBy({
          top: Math.min(360, window.innerHeight * 0.55) - space,
        });
    });
  }
  const drag = useRef<number[]>([]),
    box = useRef<HTMLDivElement>(null);
  const projection = globe
    ? geoOrthographic().rotate([rotation, -17]).scale(211).translate([400, 225])
    : geoNaturalEarth1().fitExtent(
        [
          [8, 10],
          [792, 440],
        ],
        sphere,
      );
  const draw = geoPath(projection);
  const outlines = useMemo(
    () => ({ world: draw(earth) || "", grid: draw(grid) || "" }),
    [rotation, globe],
  );
  const pos = (e: EventItem) => projection([e.place!.x, e.place!.y])!;
  const origin = mini && items[0]?.place ? pos(items[0]) : [400, 225];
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
      (!showRemote && e.format === 1) ||
      !onFace(e) ||
      (area && !inView(e))
    )
      return;
    const key = e.place.key;
    groups.set(key, [...(groups.get(key) || []), e]);
  });
  function scale(delta: number) {
    const z = Math.max(1, Math.min(18, zoom * delta));
    setZoom(z);
    setPan(z === 1 ? [0, 0] : pan.map((n) => (n * z) / zoom));
  }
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
  const online = items.filter((e) => e.format !== 0);
  return (
    <div ref={box} className={mini ? "mini" : "atlas"}>
      {!mini && (
        <div className="toolbar">
          <button
            aria-pressed={showRemote}
            disabled={remoteOnly}
            onClick={() => {
              layer(!virtual);
              select("");
            }}
          >
            <Layers />
            {t("Couche en ligne|Online layer|线上图层|طبقة الإنترنت")}
          </button>
          <button aria-pressed={area} onClick={() => limit(!area)}>
            {t("Zone visible|Visible area|当前区域|النطاق المرئي")}
          </button>
          <button aria-pressed={heat} onClick={() => heatmap(!heat)}>
            {t("Densité|Density|密度|الكثافة")}
          </button>
          <button
            aria-label="Globe"
            onClick={() => {
              select("");
              setGlobe(!globe);
              setPan([0, 0]);
              setZoom(1);
            }}
          >
            {globe ? <MapIcon /> : <Globe2 />}
          </button>
          <button
            aria-label={t("Ma position|My position|我的位置|موقعي")}
            onClick={locate}
          >
            <LocateFixed />
          </button>
          <button
            aria-label={t("Plein écran|Full screen|全屏|ملء الشاشة")}
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : box.current?.requestFullscreen?.()
            }
          >
            <Maximize />
          </button>
        </div>
      )}
      <div className="mapframe">
        <svg
          viewBox="0 0 800 450"
          className="earth"
          onPointerDown={(e) => {
            drag.current = [e.clientX, e.clientY, ...pan, rotation];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const [x, y, a, b, r] = drag.current,
              k = 800 / e.currentTarget.clientWidth;
            if (globe) rotate(r + ((e.clientX - x) * k) / 4);
            setPan([
              globe ? 0 : a + (e.clientX - x) * k,
              b + (e.clientY - y) * k,
            ]);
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
              className={
                "pin " +
                (g.some((e) => e.format === 1) ? "remote " : "") +
                (heat ? "heat " : "") +
                (key === selected ? "chosen" : "")
              }
              aria-label={cities(g) + " " + g.length}
              aria-pressed={mini ? undefined : selected === key}
              style={{
                left: x / 8 + "%",
                top: y / 4.5 + "%",
                background: heat
                  ? ""
                  : g[0].format === 1
                    ? "#afbcff"
                    : g.length > 1
                      ? ""
                      : `hsl(${g[0].category * 30} 75% 73%)`,
              }}
              onClick={(ev) => choosePin(ev.currentTarget, key)}
            >
              {heat ? (
                g.length
              ) : g.length > 1 ? (
                g.length
              ) : g[0].format === 1 ? (
                <Radio />
              ) : (
                <MapPin />
              )}
            </button>
          );
        })}
        <div className="zoom">
          <button aria-label="Zoom +" onClick={() => scale(1.7)}>
            <Plus />
          </button>
          <button aria-label="Zoom −" onClick={() => scale(1 / 1.7)}>
            <Minus />
          </button>
        </div>
        {!mini && online.length > 0 && (
          <button className="floating" onClick={showOnline}>
            <Radio />
            {online.length} {t("en ligne|online|在线|عبر الإنترنت")} ·{" "}
            {online.filter((e) => !e.place).length}{" "}
            {t("sans lieu|unlocated|无地点|بلا موقع")}
          </button>
        )}
      </div>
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
              {t("Fermer|Close|关闭|إغلاق")}
            </button>
          </div>
          {renderEvents(group)}
        </section>
      )}
    </div>
  );
}
