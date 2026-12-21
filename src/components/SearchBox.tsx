import { useId, useState, useRef, useEffect } from "react";
import {
  Search,
  CalendarDays,
  Building2,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { useText } from "../i18n/useText";
import type { SearchResults } from "../services/searchService";
import type { EventItem } from "../catalog/catalogModel";

type Props = {
  value: string;
  results: SearchResults;
  directory: boolean;
  onChange: (q: string) => void;
  onEvent: (event: EventItem) => void;
  onOrganization: (id: string) => void;
  onLocation: (country: string, center?: string) => void;
};
export function SearchBox({
  value,
  results,
  directory,
  onChange,
  onEvent,
  onOrganization,
  onLocation,
}: Props) {
  const { t, info, org, country, date } = useText();
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(-1);
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const label = directory
    ? t("Organisation|Organization|组织|منظمة")
    : t(
        "Ville, événement, organisation…|City, event, organization…|城市、活动、组织…|مدينة، فعالية، منظمة…",
      );
  const groups = [
    {
      title: t("Événements|Events|活动|فعاليات"),
      icon: CalendarDays,
      options: directory
        ? []
        : results.events.slice(0, 3).map((e) => ({
            title: info(e).title,
            detail: date(e.start, e.zone, {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            select: () => onEvent(e),
          })),
    },
    {
      title: t("Organisations|Organizations|组织|المنظمات"),
      icon: Building2,
      options: results.organizations.slice(0, 3).map((code) => ({
        title: org(code),
        detail: "",
        select: () => onOrganization(code),
      })),
    },
    {
      title: t("Lieux|Locations|地点|الأماكن"),
      icon: MapPin,
      options: directory
        ? []
        : [
            ...results.countries.map((code) => ({
              title: country(code),
              detail: t("Pays|Country|国家|بلد"),
              select: () => onLocation(code),
            })),
            ...results.cities.map((city) => ({
              title: city.city,
              detail: country(city.code),
              select: () => onLocation(city.code, city.key),
            })),
          ].slice(0, 4),
    },
  ];
  const choices = groups.flatMap((group) => group.options);
  const visible = expanded && value.trim().length > 0 && choices.length > 0;
  const current = visible && choices[active] ? active : -1;
  useEffect(() => {
    if (current >= 0)
      list.current
        ?.querySelector('[aria-selected="true"]')
        ?.scrollIntoView({ block: "nearest" });
  }, [current]);
  function close() {
    setExpanded(false);
    setActive(-1);
  }
  function choose(index: number) {
    close();
    choices[index].select();
  }
  return (
    <div className="query">
      <Search aria-hidden />
      <input
        type="search"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={visible ? id : undefined}
        aria-activedescendant={current >= 0 ? id + "-" + current : undefined}
        autoComplete="off"
        maxLength={150}
        placeholder={label}
        value={value}
        onChange={(event) => {
          setExpanded(true);
          setActive(-1);
          onChange(event.target.value);
        }}
        onFocus={() => setExpanded(true)}
        onClick={() => setExpanded(true)}
        onBlur={close}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape") {
            close();
            return;
          }
          if (event.key === "Enter") {
            if (current >= 0) {
              event.preventDefault();
              choose(current);
            } else close();
          }
          if (
            choices.length &&
            value.trim() &&
            (event.key === "ArrowDown" || event.key === "ArrowUp")
          ) {
            event.preventDefault();
            setExpanded(true);
            setActive(
              event.key === "ArrowDown"
                ? (current + 1) % choices.length
                : current <= 0
                  ? choices.length - 1
                  : current - 1,
            );
          }
        }}
      />
      {visible && (
        <div
          className="suggestions"
          id={id}
          role="listbox"
          aria-label={t("Suggestions|Suggestions|建议|اقتراحات")}
          ref={list}
          onMouseDown={(e) => e.preventDefault()}
        >
          {groups.map(
            ({ title, icon: Icon, options }) =>
              options.length > 0 && (
                <div role="group" key={title} aria-label={title}>
                  <div className="suggestionHeading" aria-hidden>
                    {title}
                  </div>
                  {options.map((option) => {
                    const index = choices.indexOf(option);
                    return (
                      <div
                        role="option"
                        key={index}
                        id={id + "-" + index}
                        aria-selected={current === index}
                        onClick={() => choose(index)}
                      >
                        <Icon aria-hidden />
                        <bdi>{option.title}</bdi>
                        <span>{option.detail}</span>
                        <ArrowUpRight aria-hidden />
                      </div>
                    );
                  })}
                </div>
              ),
          )}
        </div>
      )}
    </div>
  );
}
