import { Link } from "@tanstack/react-router";
import { eventPath } from "../paths";
import { statuses, bookings } from "../programs";
import { createFileRoute } from "@tanstack/react-router";
import { usePortal } from "../Portal";
import { useText } from "../i18n";
import { CalendarDays, Languages, MapPin } from "lucide-react";
import { events, categories, type EventItem } from "../catalog";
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
  const parent = events.find((item) => item.id === e.parentId);
  const related = events.filter((item) => item.parentId === e.id);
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
        <div className="cover" style={poster(e.photo)} />
        <div className="storyHeading">
          <div className="overline">
            {t(formats[e.format])} · {t(categories[e.category])}
            {program ? (
              <div>
                {t(statuses[program.status])} · {t(bookings[program.booking])}
              </div>
            ) : (
              (e.category < 2 || e.org === "FB") && <div>{testNotice}</div>
            )}
          </div>
          <h1 className="pageTitle" tabIndex={-1} dir="auto" lang={actual}>
            {text.title}
          </h1>
          {e.end <= now && (
            <small>
              {t("Événement terminé|Event ended|活动已结束|انتهت الفعالية")}
            </small>
          )}
          <div className="fact">
            <CalendarDays />
            <div>
              {program
                ? new Intl.DateTimeFormat(lang, {
                    timeZone: e.zone,
                    dateStyle: "long",
                  }).formatRange(e.start, e.end - 1)
                : when(primaryZone)}
              {!program && e.zone !== zone && <p>{when(secondaryZone)}</p>}
            </div>
          </div>
          {e.format !== 1 && e.place && (
            <div className="fact">
              <MapPin />
              {e.venue && e.venue + ", "}
              {country(e.place.code)}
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
          {parent && (
            <Link className="parentEvent" to={eventPath(parent) + "/"}>
              {info(parent).title}
            </Link>
          )}
          {shareButton}
          {panel === "share" && share}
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
          {program && (
            <div className="programDetails">
              {program.destinations && (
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
              <p>
                <strong>
                  {t(
                    "Conditions de participation|Participation requirements|参与条件|شروط المشاركة",
                  )}
                </strong>
                <br />
                {t(program.conditions)}
              </p>
              {link(
                program.official,
                t("Site de l’événement|Event website|活动网站|موقع الفعالية"),
              )}
              {program.tickets &&
                program.booking === "open" &&
                program.status === "confirmed" &&
                e.end > now &&
                link(
                  program.tickets,
                  t(
                    "Inscription chez l’organisateur|Register with the organizer|前往主办方网站报名|التسجيل لدى المنظم",
                  ),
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
          {e.org === "NO" &&
            link(
              "https://2026.silvensa.org/en/",
              t(
                "Programme officiel de Silvensa|Official Silvensa program|Silvensa 官方活动安排|برنامج سيلفنسا الرسمي",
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
        <div className="placeBlock">
          {!program?.parentId && e.format !== 1 && e.place && (
            <>
              <p>
                {e.venue && e.venue + ", "}
                {country(e.place.code)}
              </p>
              <Atlas mini items={[e]} />
              {link(
                "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(
                    program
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
          {cards(related, false)}
        </section>
      )}
      <small>
        {t("Mis à jour|Updated|更新|تحديث")} ·{" "}
        {date(e.updated, zone, { dateStyle: "medium" })} · {testNotice}
      </small>
    </article>
  );
}
