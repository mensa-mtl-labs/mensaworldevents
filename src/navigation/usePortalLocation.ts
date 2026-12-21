import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import type { Filters } from "../catalog/catalog";
import {
  parseQuery,
  publicQuery,
  resolvePage,
  routes,
  redirectPath,
} from "./paths";

const pageOnly = [
  "mode",
  "date",
  "projection",
  "marker",
  "zoom",
  "lat",
  "lng",
  "density",
  "layer",
  "area",
  "page",
];
export function usePortalLocation(session: string) {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname.replace(/\/$/, "") || "/";
  const page = resolvePage(path);
  const query = Object.fromEntries(new URLSearchParams(location.searchStr));
  const f = parseQuery(query);
  if (page.country) f.country = page.country;
  if (page.cat) f.cat = page.cat;
  if (path === routes.replays) f.archive = "replay";
  function visit(
    to: string,
    search: Record<string, string> = {},
    replace = false,
    detail = false,
  ) {
    void navigate({
      to,
      search,
      replace,
      resetScroll: detail,
      state: (prev) => ({ ...prev, portalReturn: detail }),
    });
  }
  useEffect(() => {
    if (!session && path !== routes.login) {
      visit(
        routes.login,
        { redirect: location.pathname + location.searchStr },
        true,
      );
    } else if (session && path === routes.login) {
      const target = new URL(
        redirectPath(query.redirect),
        window.location.origin,
      );
      visit(target.pathname, Object.fromEntries(target.searchParams), true);
    }
  }, [session, location.href]);
  function change(patch: Filters, replace = false, target?: string) {
    const next = { ...f, ...patch };
    if (!("page" in patch) && !("list" in patch)) delete next.page;
    let to = target ?? path;
    if (to !== path) {
      for (const k of pageOnly) delete next[k];
      if (page.period && to !== "/" && !next.from && !next.to)
        Object.assign(next, page.period);
    }
    if (to === path && page.country) {
      if (next.country === page.country) delete next.country;
      else to = routes.results;
    }
    if (to === path && page.cat) {
      if (next.cat === page.cat) delete next.cat;
      else to = routes.results;
    }
    if (to === routes.online || to === routes.replays) {
      if (next.archive === "replay") {
        to = routes.replays;
        delete next.archive;
      } else to = routes.online;
      if (next.format === "0") delete next.format;
    }
    if (to === routes.calendar && (patch.from || patch.to))
      next.date = patch.from || patch.to;
    if (
      to === routes.map &&
      Object.keys(patch).some((k) => !pageOnly.includes(k))
    )
      delete next.marker;
    visit(to, publicQuery(next), replace);
  }
  return { path, page, f, change, visit };
}
