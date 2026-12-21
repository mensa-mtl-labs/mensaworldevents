import { useState, useRef, useMemo, useId, useEffect } from "react";
import { Check, ChevronDown, Globe2, Search } from "lucide-react";
import { useText } from "../i18n/useText";
import {
  zoneOptions,
  matchingZones,
  systemZone,
  offsetGroups,
  offsetLabel,
} from "../i18n/timeZones";

export function TimeZoneSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (zone?: string) => void;
}) {
  const { t, lang } = useText();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [opened, setOpened] = useState(0);

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const options = useMemo(() => zoneOptions(lang), [lang]);
  const current = offsetLabel(value, opened || Date.now());
  const local = t("myTimeZone");
  const label = t("timeZoneSelector");
  const placeholder = t("searchCountryOrCity");
  const groups = useMemo(
    () => (opened ? offsetGroups(options, opened) : []),
    [opened, options],
  );
  const rows = useMemo(
    () =>
      groups.flatMap(({ offset, zones }) => {
        const matches = matchingZones(zones, query);
        if (!matches.length) return [];
        const summary = matches
          .filter((o) => o.id !== "UTC")
          .slice(0, 3)
          .map((o) => o.city)
          .join(", ");
        return [
          { offset, summary: summary || "UTC", selected: offset === current },
        ];
      }),
    [groups, query, current],
  );
  const currentIndex = rows.findIndex((o) => o.selected);
  const cursor = active < 0 ? Math.max(currentIndex, 0) : active;

  useEffect(() => {
    if (!opened) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpened(0);
    };
    document.addEventListener("pointerdown", outside);
    root.current?.querySelector("input")?.focus({ preventScroll: true });
    root.current
      ?.querySelector(".zoneMenu")
      ?.scrollIntoView({ block: "nearest" });
    return () => document.removeEventListener("pointerdown", outside);
  }, [opened]);
  useEffect(() => {
    const option = document.getElementById(id + "-" + cursor);
    const list = option?.parentElement;
    if (!opened || !option || !list) return;
    const top =
      option.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (active < 0)
      list.scrollTop += top - (list.clientHeight - option.offsetHeight) / 2;
    else option.scrollIntoView({ block: "nearest" });
  }, [active, cursor, opened, query, id]);

  function close() {
    setOpened(0);
    trigger.current?.focus({ preventScroll: true });
  }
  function choose(index: number) {
    const row = rows[index];
    if (!row) return;
    close();
    onChange(row.offset.slice(3));
  }
  return (
    <div
      ref={root}
      className="zonePicker"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpened(0);
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="zoneTrigger"
        aria-label={label + " · " + current}
        value={value}
        aria-expanded={!!opened}
        aria-haspopup="listbox"
        aria-controls={opened ? id : undefined}
        onClick={() => {
          if (opened) {
            close();
            return;
          }
          setQuery("");

          setActive(-1);
          setOpened(Date.now());
        }}
      >
        <Globe2 />
        <span>
          {value === systemZone && local + " · "}
          <bdi dir="ltr">{current}</bdi>
        </span>
        <ChevronDown />
      </button>
      {!!opened && (
        <div className="zoneMenu">
          {value !== systemZone && (
            <button
              type="button"
              className="zoneLocal"
              onClick={() => {
                close();
                onChange(undefined);
              }}
            >
              <Globe2 />
              {local}
              <bdi dir="ltr">{offsetLabel(systemZone, opened)}</bdi>
            </button>
          )}
          <div className="zoneSearch">
            <Search />
            <input
              autoComplete="off"
              role="combobox"
              aria-expanded="true"
              aria-controls={id}
              aria-activedescendant={
                rows[cursor] ? id + "-" + cursor : undefined
              }
              aria-autocomplete="list"
              aria-label={placeholder}
              placeholder={placeholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);

                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  close();
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  choose(cursor);
                }
                if (
                  rows.length &&
                  (e.key === "ArrowDown" || e.key === "ArrowUp")
                ) {
                  e.preventDefault();
                  setActive(
                    (cursor + (e.key === "ArrowDown" ? 1 : -1) + rows.length) %
                      rows.length,
                  );
                }
              }}
            />
          </div>
          <div
            className="zoneList"
            role="listbox"
            id={id}
            aria-label={label}
            onMouseDown={(e) => e.preventDefault()}
          >
            {rows.map(({ summary, offset, selected }, i) => (
              <div
                key={offset}
                id={id + "-" + i}
                role="option"
                aria-selected={selected}
                data-offset={offset}
                className={i === cursor ? "highlighted" : ""}
                onClick={() => choose(i)}
              >
                <bdi dir="ltr">{offset}</bdi>
                <span className="zonePreview">{summary}</span>
                {selected && <Check />}
              </div>
            ))}
          </div>
          {!rows.length && <p role="status">{t("noTimeZonesFound")}</p>}
        </div>
      )}
    </div>
  );
}
