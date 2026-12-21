import { similarEvents } from "../catalog/discovery";
import { eventCalendar } from "../services/eventCalendar";
import { Link } from "@tanstack/react-router";
import { eventPath } from "../navigation/paths";
import { statuses, bookings } from "../i18n/programLabels";

import { usePortal } from "../app/Portal";
import { useText, formats } from "../i18n/useText";
import {
  CalendarDays,
  Languages,
  MapPin,
  Ticket,
  CalendarPlus,
  ArrowUpRight,
  Download,
} from "lucide-react";
import {
  catalog,
  prices,
  events,
  categories,
  type EventItem,
} from "../catalog/catalog";

import { Atlas } from "../components/Atlas";
import { CatalogPage } from "./CatalogPage";

export function EventPage() {
  const { page, event, subpageContent } = usePortal();
  if (page.period) return <CatalogPage />;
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
  const similar = related.length ? [] : similarEvents(e, events, now);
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
              <Languages aria-hidden="true" />
              <span>
                <span className="sr-only">{t("spokenLanguages")} </span>
                {e.langs.map((l) => language.of(l)).join(", ")}
              </span>
            </div>
          )}
          {!pricing && (
            <div className="fact">
              <Ticket />
              {t(prices[e.price ?? "unknown"])}
            </div>
          )}
          {pricing && (
            <a className="fact ticketJump" href="#ticket-prices">
              <Ticket />
              {t("paidViewTicketPrices")}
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
                {t("register")}
                <ArrowUpRight />
              </a>
            )}
            {active && (
              <details className="addCalendar" key={e.id}>
                <summary>
                  <CalendarPlus />
                  {t("addToCalendar")}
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
                    {t("download")} .ics <Download />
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
              ? t("eventEnded")
              : program
                ? [
                    t(statuses[program.status]),
                    ...(active ? [t(bookings[program.booking])] : []),
                  ].join(" · ")
                : e.source.kind === "mixed"
                  ? t("officialProgramSampleTimes")
                  : testNotice}
          </span>
        </div>
      </div>
      <div className="storyBody">
        <div>
          <h2>{t("aboutTheEvent")}</h2>
          {actual !== lang && (
            <p className="fallback">
              {t("textAvailableIn")} {language.of(actual)}
            </p>
          )}
          <p className="description" dir="auto" lang={actual}>
            {text.description}
          </p>
          {program?.agenda && (
            <section className="agenda">
              <h2>{t("programHighlights")}</h2>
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
                link(program.agendaSource, t("whatTheTicketIncludes"))}
            </section>
          )}
          {program && (
            <div className="programDetails">
              <h2>{t("participationRequirements")}</h2>
              <p>{t(program.conditions)}</p>
              {e.source.kind !== "fictional" &&
                link(e.source.url, t("eventWebsite"))}
              {!related.length && program.destinations && (
                <p>
                  <strong>{t("proposedDestinations")}</strong>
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
                    <small>{t(i ? "coHost" : "host")}</small>
                    {profile(id)}
                    {url(id) && link(url(id)!, t("officialSite"))}
                  </div>
                ),
            )}
          </div>
          {!program &&
            e.source.kind !== "fictional" &&
            link(e.source.url, t("officialProgram"))}
          {e.registration &&
            e.end > now &&
            link(e.registration, t("demoRegistrationExampleOrg"))}
          {e.video && link(e.video, t("sampleReplayYouTube"))}
        </div>
        <aside>
          {pricing && (
            <section tabIndex={-1} id="ticket-prices" className="eventPricing">
              <h2>{t("earlyBirdTickets")}</h2>
              <p>
                {t(
                  Date.parse(pricing.deadline) >= now
                    ? "ticketDeadline"
                    : "offerEnded",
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
                  <div key={t(rate.label)}>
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
              {tickets && link(tickets, t("checkTicketAvailability"))}
            </section>
          )}
          <div className="placeBlock">
            {e.locationKind === "city" && e.place && (
              <>
                <h2>{t("location")}</h2>
                <p>{location}</p>
                <Atlas mini items={[e]} />
                {link(
                  "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(
                      e.source.kind !== "fictional"
                        ? e.venue + ", " + country(e.place.code)
                        : [e.place.y, e.place.x].join(","),
                    ),
                  t("viewOnGoogleMaps"),
                )}
              </>
            )}
          </div>
        </aside>
      </div>
      {similar.length > 0 && (
        <section className="related similar">
          <h2>{t("similarEvents")}</h2>
          {cards(similar, false)}
        </section>
      )}
      {related.length > 0 && (
        <section className="related">
          <h2>
            {t(
              related.every((item) => item.category === 8)
                ? "relatedTours"
                : "partOfThisGathering",
            )}
          </h2>
          {program?.destinations && (
            <p>
              {t("proposedDestinations")} · {program.destinations.join(" · ")}
            </p>
          )}
          {cards(related, false)}
        </section>
      )}
      <small>
        {program?.verifiedOn ? t("sourcesChecked") : t("listingUpdated")} ·{" "}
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
