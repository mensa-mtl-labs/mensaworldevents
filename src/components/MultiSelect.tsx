import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { useText } from "../i18n/useText";

export function MultiSelect({
  name,
  label,
  options,
  value,
  onChange,
  placeholder,
  className = "",
  groupBy,
}: {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  value?: string;
  onChange: (value?: string) => void;
  placeholder?: string;
  className?: string;
  groupBy?: (value: string) => string;
}) {
  const { t, lang } = useText();
  const groups = new Map<string, typeof options>();
  for (const option of options) {
    const group = groupBy?.(option.value) ?? "";
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(option);
  }
  const root = useRef<HTMLDetailsElement>(null);
  const values = value?.split(",") ?? [];
  const text =
    values
      .map((v) => options.find((o) => o.value === v)?.label ?? v)
      .join(", ") ||
    placeholder ||
    t("all");
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node))
        root.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  return (
    <details
      ref={root}
      data-filter={name}
      className={"multiSelect " + className}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          e.currentTarget.open = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label={label + " · " + text} title={text}>
        <span>{text}</span>
        <ChevronDown />
      </summary>
      <div className="multiChoices" role="group" aria-label={label}>
        <button
          type="button"
          disabled={!values.length}
          onClick={() => onChange(undefined)}
        >
          {t("clearSelection")}
        </button>
        {Array.from(groups)
          .sort(([a], [b]) => a.localeCompare(b, lang))
          .map(([group, members]) => (
            <div
              key={group}
              role={group ? "group" : undefined}
              aria-label={group || undefined}
            >
              {group && <div className="optionGroup">{group}</div>}
              {members.map((o) => (
                <label key={o.value}>
                  <input
                    type="checkbox"
                    name={name}
                    value={o.value}
                    checked={values.includes(o.value)}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...values, o.value]
                        : values.filter((v) => v !== o.value);
                      onChange(next.join(",") || undefined);
                    }}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          ))}
      </div>
    </details>
  );
}
