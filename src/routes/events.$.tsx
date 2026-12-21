import { eventCalendar } from "../eventCalendar";
import { Link, createFileRoute } from "@tanstack/react-router";
import { eventPath } from "../paths";
import { statuses, bookings } from "../programLabels";

import { usePortal } from "../Portal";
import { useText } from "../i18n";
import {
  CalendarDays,
  Languages,
  MapPin,
  Ticket,
  CalendarPlus,
  ArrowUpRight,
  Download,
} from "lucide-react";
import { catalog, categories, type EventItem } from "../catalog";
import { formats } from "../i18n";
import { Atlas } from "../Atlas";
import { Catalog } from "../CatalogPage";
export const Route = createFileRoute("/events/$")({
  component: EventOrArchive,
});
function EventOrArchive() {
  const { page, event, subpageContent } = usePortal();
  if (page.period) return <Catalog />;
  return subpageContent(event ? <EventDetails e={event} /> : undefined);
}
function EventDetails({ e }: { e: EventItem }) {
  const { t, info, language, country, lang, date } = useText();
  const {
    cards,
    zone,
    poster,
    testNotice,
    now,
    shareButton,
    panel,
    share,
    profile,
    url,
    link,
  } = usePortal();
  const program = e.program;
  const pricing = program?.pricing;
  const location =
    e.format === 1
      ? t(formats[1])
      : [e.venue, e.place && country(e.place.code)].filter(Boolean).join(", ");
  const active =
    e.end > now &&
    program?.status !== "cancelled" &&
    program?.status !== "postponed";
  const tickets =
    active &&
    program?.status === "confirmed" &&
    program.booking === "open" &&
    program.tickets;
  const calendar = eventCalendar(
    e,
    info(e).title,
    location,
    window.location.origin + window.location.pathname,
  );
  const parent = e.parentId ? catalog.event(e.parentId) : undefined;
  const related = catalog.children(e.id);
  const text = info(e);
  const actual =
    Object.keys(e.texts).find((k) => e.texts[k] === text) || e.original;
  const primaryZone = e.format === 1 ? zone : e.zone;
  const secondaryZone = e.format === 1 ? e.zone : zone;
  const when = (z: string) =>
    new Intl.DateTimeFormat(lang, {
      timeZone: z,
      dateStyle: "medium",
      timeStyle: "short",
    }).formatRange(e.start, e.end) +
    " · " +
    z;
  return (
    <article className="eventPage">
      <div className="storyLead">
        <div className="storyHeading">
          <div className="overline">
            {t(formats[e.format])} · {t(categories[e.category])}
          </div>
          <h1 className="pageTitle" tabIndex={-1} dir="auto" lang={actual}>
            {text.title}
          </h1>
          <div className="fact">
            <CalendarDays />
            <div>
              {e.allDay
                ? new Intl.DateTimeFormat(lang, {
                    timeZone: e.zone,
                    dateStyle: "long",
                  }).formatRange(e.start, e.end - 1)
                : when(primaryZone)}
              {!e.allDay && e.zone !== zone && <p>{when(secondaryZone)}</p>}
            </div>
          </div>
          {e.format !== 1 && e.place && (
            <div className="fact">
              <MapPin />
              {location}
            </div>
          )}
          {e.langs.length > 0 && (
            <div className="fact">
              <Languages />
              {t(
                "Langues parlées|Spoken languages|活动语言|اللغات المستخدمة",
              )}{" "}
              · {e.langs.map((l) => language.of(l)).join(", ")}
            </div>
          )}
          {pricing && (
            <a className="fact ticketJump" href="#ticket-prices">
              <Ticket />
              {t(
                "Voir les tarifs|View ticket prices|查看票价|عرض أسعار التذاكر",
              )}
            </a>
          )}
          {parent && (
            <Link className="parentEvent" to={eventPath(parent) + "/"}>
              {info(parent).title}
            </Link>
          )}
          <div className="eventActions">
            {tickets && (
              <a
                className="registerEvent"
                href={tickets}
                target="_blank"
                rel="noreferrer"
              >
                {t("S’inscrire|Register|报名|التسجيل")}
                <ArrowUpRight />
              </a>
            )}
            {active && (
              <details className="addCalendar" key={e.id}>
                <summary>
                  <CalendarPlus />
                  {t(
                    "Ajouter au calendrier|Add to calendar|添加至日历|أضف إلى التقويم",
                  )}
                </summary>
                <div>
                  {link(calendar.google, "Google Calendar")}
                  {link(calendar.outlook, "Outlook")}
                  <a
                    href={
                      "data:text/calendar;charset=utf-8," +
                      encodeURIComponent(calendar.ics)
                    }
                    download={e.id + ".ics"}
                  >
                    {t("Télécharger|Download|下载|تنزيل")} .ics <Download />
                  </a>
                </div>
              </details>
            )}
            {shareButton}
          </div>
          {panel === "share" && share}
        </div>
        <div className="cover" style={poster(e.photo)}>
          <span className="eventStatus">
            {e.end <= now
              ? t("Événement terminé|Event ended|活动已结束|انتهت الفعالية")
              : program
                ? [
                    t(statuses[program.status]),
                    ...(active ? [t(bookings[program.booking])] : []),
                  ].join(" · ")
                : e.source.kind === "mixed"
                  ? t(
                      "Programme officiel · Horaires fictifs|Official program · Sample times|官方活动 · 模拟时间|برنامج رسمي · أوقات افتراضية",
                    )
                  : testNotice}
          </span>
        </div>
      </div>
      <div className="storyBody">
        <div>
          <h2>
            {t("À propos de la rencontre|About the event|活动介绍|عن الفعالية")}
          </h2>
          {actual !== lang && (
            <p className="fallback">
              {t(
                "Texte disponible en|Text available in|内容语言|النص متاح باللغة",
              )}{" "}
              {language.of(actual)}
            </p>
          )}
          <p className="description" dir="auto" lang={actual}>
            {text.description}
          </p>
          {program?.agenda && (
            <section className="agenda">
              <h2>
                {t(
                  "Temps forts du programme|Program highlights|日程亮点|أبرز فقرات البرنامج",
                )}
              </h2>
              <ol>
                {program.agenda.map((entry) => (
                  <li key={entry.date}>
                    <time dateTime={entry.date}>
                      {date(Date.parse(entry.date), "UTC", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </time>
                    <span>{t(entry.label)}</span>
                  </li>
                ))}
              </ol>
              {program.agendaSource &&
                link(
                  program.agendaSource,
                  t(
                    "Prestations incluses|What the ticket includes|票价包含内容|ما تشمله التذكرة",
                  ),
                )}
            </section>
          )}
          {program && (
            <div className="programDetails">
              <h2>
                {t(
                  "Conditions de participation|Participation requirements|参与条件|شروط المشاركة",
                )}
              </h2>
              <p>{t(program.conditions)}</p>
              {e.source.kind !== "fictional" &&
                link(
                  e.source.url,
                  t("Site de l’événement|Event website|活动网站|موقع الفعالية"),
                )}
              {!related.length && program.destinations && (
                <p>
                  <strong>
                    {t(
                      "Destinations envisagées|Proposed destinations|拟议目的地|الوجهات المقترحة",
                    )}
                  </strong>
                  <br />
                  {program.destinations.join(" · ")}
                </p>
              )}
            </div>
          )}
          <div className="stack">
            {[e.org, e.co].map(
              (id, i) =>
                id && (
                  <div key={id}>
                    <small>
                      {t(
                        i
                          ? "Coorganisation|Co-host|协办|منظّم مشارك"
                          : "Organisation|Host|主办|المنظّم",
                      )}
                    </small>
                    {profile(id)}
                    {url(id) &&
                      link(
                        url(id)!,
                        t("Site officiel|Official site|官方网站|الموقع الرسمي"),
                      )}
                  </div>
                ),
            )}
          </div>
          {!program &&
            e.source.kind !== "fictional" &&
            link(
              e.source.url,
              t(
                "Programme officiel|Official program|官方活动安排|البرنامج الرسمي",
              ),
            )}
          {e.registration &&
            e.end > now &&
            link(
              e.registration,
              t(
                "Inscription fictive · example.org|Demo registration · example.org|模拟报名 · example.org|تسجيل تجريبي · example.org",
              ),
            )}
          {e.video &&
            link(
              e.video,
              t(
                "Replay de démonstration · YouTube|Sample replay · YouTube|演示回放 · YouTube|تسجيل تجريبي · YouTube",
              ),
            )}
        </div>
        <aside>
          {pricing && (
            <section tabIndex={-1} id="ticket-prices" className="eventPricing">
              <h2>
                {t(
                  "Tarifs Early Bird|Early Bird tickets|早鸟票价|أسعار الحجز المبكر",
                )}
              </h2>
              <p>
                {t(
                  Date.parse(pricing.deadline) >= now
                    ? "Jusqu’au|Until|截止日期|حتى"
                    : "Offre terminée le|Offer ended|优惠结束于|انتهى العرض في",
                )}{" "}
                <time dateTime={pricing.deadline}>
                  {date(Date.parse(pricing.deadline), e.zone, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>{" "}
                ·{" "}
                {
                  new Intl.DateTimeFormat(lang, {
                    timeZone: e.zone,
                    timeZoneName: "shortOffset",
                  })
                    .formatToParts(Date.parse(pricing.deadline))
                    .find((part) => part.type === "timeZoneName")?.value
                }
              </p>
              <dl>
                {pricing.rates.map((rate) => (
                  <div key={rate.label}>
                    <dt>{t(rate.label)}</dt>
                    <dd>
                      {new Intl.NumberFormat(lang, {
                        style: "currency",
                        currency: pricing.currency,
                        currencyDisplay: "code",
                        maximumFractionDigits: 0,
                      }).format(rate.amount)}
                    </dd>
                  </div>
                ))}
              </dl>
              <p>{t(pricing.terms)}</p>
              {tickets &&
                link(
                  tickets,
                  t(
                    "Consulter la billetterie|Check ticket availability|查看余票|تحقق من توفر التذاكر",
                  ),
                )}
            </section>
          )}
          <div className="placeBlock">
            {e.locationKind === "city" && e.place && (
              <>
                <h2>{t("Lieu|Location|地点|الموقع")}</h2>
                <p>{location}</p>
                <Atlas mini items={[e]} />
                {link(
                  "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(
                      e.source.kind !== "fictional"
                        ? e.venue + ", " + country(e.place.code)
                        : [e.place.y, e.place.x].join(","),
                    ),
                  t(
                    "Voir sur Google Maps|View on Google Maps|在 Google 地图中查看|عرض على خرائط Google",
                  ),
                )}
              </>
            )}
          </div>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="related">
          <h2>
            {t(
              related.every((item) => item.category === 8)
                ? "Excursions associées|Related tours|相关旅行|رحلات مرتبطة"
                : "Au programme|Part of this gathering|相关活动|ضمن برنامج اللقاء",
            )}
          </h2>
          {program?.destinations && (
            <p>
              {t(
                "Destinations envisagées|Proposed destinations|拟议目的地|الوجهات المقترحة",
              )}{" "}
              · {program.destinations.join(" · ")}
            </p>
          )}
          {cards(related, false)}
        </section>
      )}
      <small>
        {program?.verifiedOn
          ? t(
              "Sources vérifiées le|Sources checked|来源核实于|تاريخ التحقق من المصادر",
            )
          : t(
              "Fiche mise à jour le|Listing updated|页面更新|تحديث الصفحة",
            )}{" "}
        ·{" "}
        {date(
          program?.verifiedOn ? Date.parse(program.verifiedOn) : e.updated,
          "UTC",
          { dateStyle: "medium" },
        )}{" "}
        · {testNotice}
      </small>
    </article>
  );
}
