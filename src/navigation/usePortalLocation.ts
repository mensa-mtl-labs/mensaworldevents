import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import type { Filters } from "../catalog/catalog";
import {
  onlineFilters,
  parseQuery,
  publicQuery,
  resolvePage,
  routes,
  redirectPath,
} from "./paths";

declare module "@tanstack/react-router" {
  interface HistoryState {
    parkedFilters?: Filters;
  }
}
const pageOnly = [
  "mode",
  "date",
  "projection",
  "marker",
  "zoom",
  "lat",
  "lng",

  "page",
];
export function usePortalLocation(session: string) {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname.replace(/\/$/, "") || "/";
  const page = resolvePage(path);
  const query = Object.fromEntries(new URLSearchParams(location.searchStr));
  const parsed = parseQuery(query);
  const f =
    page.view === "online"
      ? onlineFilters(parsed, path === routes.replays)
      : { ...parsed };
  if (page.view === "map") delete f.format;
  const needsCleanup =
    (page.view === "online" || page.view === "map") &&
    Object.keys(parsed).some((k) => !(k in f));
  if (page.country) f.country = page.country;
  if (page.cat) f.cat = page.cat;
  if (path === routes.replays) f.archive = "replay";
  // Detail pages have clean URLs. Preserve the active browse criteria in this history entry.
  const carried = { ...location.state.parkedFilters, ...f };
  for (const key of [...pageOnly, "archive"]) delete carried[key];
  const detailState = { portalReturn: true, parkedFilters: carried };
  function visit(
    to: string,
    search: Record<string, string> = {},
    replace = false,
    detail = false,
    parkedFilters = detail ? carried : location.state.parkedFilters,
  ) {
    void navigate({
      to,
      search,
      replace,
      resetScroll: detail,
      state: (prev) => ({
        ...prev,
        portalReturn: detail,
        parkedFilters: to === routes.login ? undefined : parkedFilters,
      }),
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
    } else if (session && needsCleanup) {
      visit(
        path,
        publicQuery(page.view === "online" ? { ...f, archive: undefined } : f),
        true,
      );
    }
  }, [session, location.href]);
  function change(patch: Filters, replace = false, target?: string) {
    const next = { ...location.state.parkedFilters, ...f, ...patch };
    const parked: Filters = {};
    function suspend(keys: string[]) {
      for (const key of keys) {
        if (next[key]) parked[key] = next[key];
        delete next[key];
      }
    }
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
    if (to === routes.map) {
      suspend(["format"]);
      if ("country" in patch) {
        for (const key of ["zoom", "lat", "lng", "marker"]) delete next[key];
        if (!("center" in patch))
          for (const key of ["center", "radius", "continent"]) delete next[key];
      }
    }
    if (to === routes.directory)
      suspend(
        Object.keys(next).filter((k) => !["q", "page", "perPage"].includes(k)),
      );
    if (to === routes.online || to === routes.replays) {
      if (next.archive === "replay") {
        to = routes.replays;
        delete next.archive;
      } else to = routes.online;
      suspend([
        "country",
        "center",
        "continent",
        "radius",
        "format",
        "collection",
      ]);
      if (to === routes.replays)
        suspend(["from", "to", "days", "hour", "zone"]);
      return visit(
        to,
        publicQuery(onlineFilters(next, to === routes.replays)),
        replace,
        false,
        parked,
      );
    }
    if (to === routes.calendar && (patch.from || patch.to))
      next.date = patch.from || patch.to;
    if (
      to === routes.map &&
      Object.keys(patch).some(
        (k) =>
          !pageOnly.includes(k) && !["perPage", "sort", "list"].includes(k),
      )
    )
      delete next.marker;
    visit(to, publicQuery(next), replace, false, parked);
  }
  return { path, page, f, change, visit, detailState };
}
