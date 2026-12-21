import { EventShelf } from "../components/EventShelf";
import { usePortal } from "../app/Portal";
import { useText } from "../i18n/useText";
import { catalog, type EventItem } from "../catalog/catalog";
import { Link } from "@tanstack/react-router";
import { organizations, eventPath } from "../navigation/paths";

export function OrganizationPage() {
  const {
    organization,
    detailState,
    forOrg,
    card,
    replays,
    change,
    poster,
    url,
    link,
    subpageContent,
  } = usePortal();
  const { org, t, country, info, period } = useText();
  if (!organization) return subpageContent();
  const host = catalog.organization(organization)!;
  const upcoming = forOrg(organization);
  const featured = upcoming.find((e) => e.id === host.featuredEventId);
  const other = upcoming.filter((e) => e !== featured);
  function shelf(label: string, items: EventItem[], path: string) {
    return (
      items.length > 0 && (
        <EventShelf
          title={t(label)}
          seeAll={() =>
            change(
              {
                org: host.id,
                archive: path === "/online/replays" ? "replay" : undefined,
              },
              false,
              path,
            )
          }
        >
          {items.map(card)}
        </EventShelf>
      )
    );
  }
  return subpageContent(
    <article className="profilePage">
      <div className="hostBanner">
        <div>
          <h1 className="pageTitle" tabIndex={-1}>
            {org(organization)}
          </h1>
          <p>
            {host.about
              ? t(host.about)
              : host.kind !== "national"
                ? t("internationalHost")
                : country(organization) + " · " + t("nationalGroupDescription")}
          </p>
          <div className="toolbar">
            {url(organization) && link(url(organization)!, t("hostWebsite"))}
            {host.channel && link(host.channel, t("mensatubesChannel"))}
            <Link
              to="/events/"
              search={{ organization: organizations[host.id] }}
            >
              {t("allEvents")}
            </Link>
          </div>
        </div>
        {featured && (
          <Link
            className="hostPick"
            state={(prev) => ({ ...prev, ...detailState })}
            to={eventPath(featured) + "/"}
            style={poster(featured.photo)}
          >
            <small>{t("featuredEvent")}</small>
            <strong>{info(featured).title}</strong>
            <span>{period(featured, featured.zone)}</span>
          </Link>
        )}
      </div>
      {host.registrationGuide && (
        <section className="registrationGuide">
          <div>
            <h2>{t("registrationGuide")}</h2>
            <p>{t(host.registrationGuide.instructions)}</p>
          </div>
          {link(host.registrationGuide.url, t("accountGuide"))}
        </section>
      )}
      {shelf(
        "upcomingInPerson",
        other.filter((e) => e.format !== 1),
        "/in-person",
      )}
      {shelf(
        "upcomingOnline",
        other.filter((e) => e.format !== 0),
        "/online",
      )}
      {shelf(
        "replays",
        replays.filter((e) => e.org === organization || e.co === organization),
        "/online/replays",
      )}
    </article>,
  );
}
