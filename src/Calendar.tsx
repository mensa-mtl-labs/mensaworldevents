import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { day, dateKey, type EventItem } from "./catalog";
import { useText } from "./i18n";
export function Calendar({
  items,
  zone,
  startDate,
  endDate,
  open,
  range,
}: {
  items: EventItem[];
  zone: string;
  startDate?: string;
  endDate?: string;
  open: (e: EventItem) => void;
  range: (a?: string, b?: string) => void;
}) {
  const { t, date, info, period } = useText();
  const today = Date.parse(dateKey(Date.now(), zone).slice(0, 10));
  // Calendar days are represented at UTC midnight, independent of DST.
  const firstDay = items.length
    ? dateKey(Math.min(...items.map((e) => e.start)), zone).slice(0, 10)
    : undefined;
  const anchor = startDate || firstDay || endDate;
  const [cursor, go] = useState(() => (anchor ? Date.parse(anchor) : today));
  const [mode, view] = useState(innerWidth < 680 ? 4 : 1),
    [start, pick] = useState("");
  useEffect(() => {
    pick("");
    if ((startDate || endDate) && anchor) go(Date.parse(anchor));
  }, [startDate, endDate, anchor]);
  const d = new Date(cursor),
    year = d.getUTCFullYear(),
    month = d.getUTCMonth();
  const locale = new Intl.Locale(navigator.language) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  const first =
    locale.getWeekInfo?.().firstDay ?? locale.weekInfo?.firstDay ?? 1;
  const week = (n: number) =>
    n - ((new Date(n).getUTCDay() - first + 7) % 7) * day;
  const firstMonth = Date.UTC(year, month, 1);
  const from = [
    Date.UTC(year, 0, 1),
    week(firstMonth),
    week(cursor),
    cursor,
    cursor,
  ][mode];
  const key = (n: number) => new Date(n).toISOString().slice(0, 10);
  const selected = (value: string) =>
    start
      ? value === start
      : !!(startDate || endDate) &&
        (!startDate || value >= startDate) &&
        (!endDate || value <= endDate);
  function choose(value: string) {
    if (!start) {
      pick(value);
      return;
    }
    const [x, y] = [start, value].sort();
    go(Date.parse(x));
    range(x, y);
    pick("");
  }
  const during = (a: number, b = a) =>
    items.filter(
      (e) =>
        dateKey(e.start, zone).slice(0, 10) <= key(b) &&
        dateKey(e.end - 1, zone).slice(0, 10) >= key(a),
    );
  function step(n: number) {
    go(
      mode === 0
        ? Date.UTC(year + n, 0)
        : mode === 1
          ? Date.UTC(year, month + n)
          : cursor + n * day * (mode === 2 ? 7 : 1),
    );
  }
  const card = (e: EventItem, cellDate?: string) => (
    <button
      className="calitem"
      key={e.id}
      style={{ borderInlineStartColor: `hsl(${e.category * 30} 70% 55%)` }}
      onClick={() => open(e)}
      title={info(e).title + " · " + period(e, zone)}
    >
      <small>
        {["●", "◉", "◐"][e.format]} {mode === 4 ? period(e, zone) : ""}{" "}
        {cellDate && dateKey(e.start, zone).slice(0, 10) < cellDate
          ? t("Suite|Continued|续|متابعة")
          : date(e.start, zone, { hour: "2-digit", minute: "2-digit" })}
      </small>
      {info(e).title} · {e.place?.city || "Online"}
    </button>
  );
  return (
    <>
      <div className="toolbar">
        {[
          "Année|Year|年|السنة",
          "Mois|Month|月|الشهر",
          "Semaine|Week|周|الأسبوع",
          "Jour|Day|天|اليوم",
          "Agenda|Agenda|日程|الأجندة",
        ].map((s, i) => (
          <button
            key={i}
            aria-pressed={i === mode}
            onClick={() => {
              pick("");
              view(i);
            }}
          >
            {t(s)}
          </button>
        ))}
      </div>
      <div className="toolbar">
        <button aria-label="−" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <b>
          {date(
            cursor,
            "UTC",
            mode === 0
              ? { year: "numeric" }
              : { month: "long", year: "numeric" },
          )}
        </b>
        <button aria-label="+" onClick={() => step(1)}>
          <ChevronRight />
        </button>
        <input
          type="date"
          aria-label="Date"
          value={key(cursor)}
          onChange={(e) => e.target.value && go(Date.parse(e.target.value))}
        />
        <button
          onClick={() => {
            pick("");
            go(today);
          }}
        >
          {t("Aujourd’hui|Today|今天|اليوم")}
        </button>
        {mode > 0 && mode < 4 && (
          <span>
            {start
              ? date(Date.parse(start), "UTC", { dateStyle: "medium" }) + " → …"
              : t(
                  "Sélectionnez deux dates pour filtrer|Pick two dates to filter|选择两个日期|اختر تاريخين",
                )}
          </span>
        )}
        {start && (
          <button onClick={() => pick("")}>
            {t("Annuler|Cancel|取消|إلغاء")}
          </button>
        )}
        {!start && (startDate || endDate) && (
          <button className="clearRange" onClick={() => range()}>
            {t("Effacer la période|Clear dates|清除日期|مسح الفترة")}
          </button>
        )}
      </div>
      {items.length === 0 && (
        <p role="status">
          {t(
            "Aucun événement pour ces critères.|No matching events.|没有匹配的活动。|لا توجد نتائج.",
          )}
        </p>
      )}
      {mode === 0 ? (
        <div className="months">
          {Array.from({ length: 12 }, (_, m) => {
            const a = Date.UTC(year, m),
              count = during(a, Date.UTC(year, m + 1) - day).length;
            return (
              <button
                key={m}
                style={{
                  background:
                    "color-mix(in srgb,var(--brand) " +
                    Math.min(50, count * 2) +
                    "%,var(--panel))",
                }}
                onClick={() => {
                  go(a);
                  view(1);
                }}
              >
                {date(a, "UTC", { month: "long" })} · {count}
              </button>
            );
          })}
        </div>
      ) : mode === 4 ? (
        <div className="agenda">
          {items
            .filter((e) => dateKey(e.end - 1, zone).slice(0, 10) >= key(cursor))
            .sort((a, b) => a.start - b.start)
            .map((e) => card(e))}
        </div>
      ) : (
        <div className="calendarScroll">
          <div
            className={
              mode === 3 ? "agenda" : mode === 2 ? "month week" : "month"
            }
          >
            {Array.from(
              { length: mode === 1 ? 42 : mode === 2 ? 7 : 1 },
              (_, i) => {
                const a = from + i * day;
                const value = key(a);
                const rows =
                  (startDate && value < startDate) ||
                  (endDate && value > endDate)
                    ? []
                    : during(a);
                return (
                  <div
                    key={a}
                    className={a === today ? "today" : ""}
                    data-date={value}
                  >
                    <button
                      className="dayHeading"
                      aria-pressed={selected(value)}
                      onClick={() => choose(value)}
                    >
                      {date(a, "UTC", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </button>
                    {mode === 1
                      ? rows.map((e) => card(e, value))
                      : Array.from({ length: 24 }, (_, h) => (
                          <div className="hour" key={h}>
                            {h}:00
                            {rows
                              .filter(
                                (e) =>
                                  (dateKey(e.start, zone).slice(0, 10) ===
                                  key(a)
                                    ? Number(dateKey(e.start, zone).slice(-2))
                                    : 0) === h,
                              )
                              .map((e) => card(e, value))}
                          </div>
                        ))}
                  </div>
                );
              },
            )}
          </div>
        </div>
      )}
    </>
  );
}
