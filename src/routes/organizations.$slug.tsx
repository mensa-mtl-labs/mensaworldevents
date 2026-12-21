import { createFileRoute } from "@tanstack/react-router";
import { usePortal } from "../Portal";
import { useText } from "../i18n";
import { catalog } from "../catalog";
import { Link } from "@tanstack/react-router";
import { organizations } from "../paths";
export const Route = createFileRoute("/organizations/$slug")({
  component: Organization,
});
function Organization() {
  const { organization, forOrg, cards, url, link, subpageContent } =
    usePortal();
  const { org, t, country } = useText();
  if (!organization) return subpageContent();
  return subpageContent(
    <article className="profilePage">
      <h1 className="pageTitle" tabIndex={-1}>
        {org(organization)}
      </h1>
      <p>
        {catalog.organization(organization)?.kind !== "national"
          ? t(
              "Communauté internationale|International community|国际社区|مجتمع دولي",
            )
          : country(organization) +
            " · " +
            t(
              "Rencontres du groupe national et de ses sections locales.|Events by this national group and its local chapters.|国家组织及地方分会的活动。|فعاليات المنظمة الوطنية وفروعها المحلية.",
            )}
      </p>
      {url(organization) &&
        link(
          url(organization)!,
          t("Site officiel|Official site|官网|الموقع الرسمي"),
        )}
      <div className="sectionTitle">
        <h2>{t("À venir|Upcoming|即将举行|قريباً")}</h2>
        <Link
          to="/events/"
          search={{ organization: organizations[organization] }}
        >
          {t("Filtrer les événements|Filter events|筛选活动|تصفية الفعاليات")}
        </Link>
      </div>
      {cards(forOrg(organization), false)}
    </article>,
  );
}
