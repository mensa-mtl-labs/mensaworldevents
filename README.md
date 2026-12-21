# Mensa World Events

Mensa World Events is a static demo of a worldwide event directory for Mensa members. Members can search by location and date, browse a map or calendar, and discover online events and recordings.

**Sign-in is simulated. All files and demo data are public.** Use `demo`, `membre`, or `guest` with the sample password `world`. Never enter real credentials. The demo has no backend, remote accounts, on-site registration, or tracking cookies.

## Project language

Write documentation, code comments, test names, developer messages, and commit messages in English. Keep localized interface strings, organizer-supplied event descriptions, proper names, and test fixtures in their respective languages.

## Run locally

Use Node.js 24 and pnpm 11. The project pins the tool versions.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL Vite prints. The sign-in form includes sample credentials. The portal starts in English regardless of the browser language and initially follows the system theme. Manual settings are temporary. The demo session lasts only in the current tab.

## Test and build

```powershell
pnpm test
pnpm build
python -m http.server 4173 --bind 127.0.0.1 --directory dist/client
```

Open the [local preview](http://127.0.0.1:4173/). When serving the site in a subdirectory, build with the matching base path. The Playwright suite uses a locally installed copy of Microsoft Edge and expects the site under `/events/`.

```powershell
$env:BASE_PATH = '/events/'
pnpm build
node tests/browser.cjs
Remove-Item Env:BASE_PATH
```

The browser suite starts a temporary HTTP server and writes screenshots to `.qa/`. Unit tests cover filters, dates, event counts, and archive retention. Run `pnpm build` again after clearing `BASE_PATH` to restore the root preview.

## Deploy to GitHub Pages

1. In the target repository, open **Settings → Pages → Build and deployment**. Select **GitHub Actions** as the source and keep Actions enabled.
2. Push the sources, including the [workflow](.github/workflows/pages.yml), `package.json`, `pnpm-lock.yaml`, and `pnpm-workspace.yaml`, to the default branch. If the files are already there, choose **Actions → GitHub Pages → Run workflow** on that branch.
3. Monitor the `build` and `deploy` jobs. Open the link in the `github-pages` environment, sign in, and reload a shared event page.

Each push to the default branch runs the unit tests, prerenders the site, and publishes only `dist/client`. GitHub supplies the base path for both root and project sites. Set `BASE_PATH` to reproduce that path locally. Links such as `/events/2026/silvensa/` work without server rewrites. The workflow requires no personal access token. Demo data remains public.

## Pages and shareable filters

TanStack Start generates a static directory for each known path under the configured base. Copy the address bar URL to share the current search. A new tab opens the simulated sign-in page and then restores the requested internal URL. The old `view`, `id`, and `profile` links are retired.

| Page | Example |
|---|---|
| Discover and sign-in | `/`, `/login/` |
| Catalog | `/events/?country=DE,US&language=en&layout=list` |
| Archives | `/events/2027/`, `/events/2027/01/`, `/events/2027/01/01/` |
| Map | `/map/?city=munich-de&radius=100&zoom=3&lat=48&lng=11` |
| Calendar | `/calendar/?mode=week&date=2027-01-01&from=2026-12-28&to=2027-01-01` |
| Online | `/online/`, `/online/replays/` |
| Directory and profile | `/organizations/`, `/organizations/far-and-bright/` |
| Country and category | `/countries/germany/`, `/categories/games/` |

The path identifies the page. Search parameters carry filters, including `q`, `continent`, `organization`, `category`, `format`, `language`, `tag`, `timezone`, `hour`, `duration`, and `archive`. Country, language, category, and format accept comma-separated choices. Use `sort=latest` or `sort=date` and `page=2` for paginated results. The calendar date identifies the visible period independently of the filter range. Map coordinates describe the viewport. Personal GPS coordinates stay in memory.

### Event permalinks

Use the local start and the last occupied day in the event time zone. A single day uses `/events/YYYY/MM/DD/slug/`, several days in one month use `/events/YYYY/MM/slug/`, and events spanning months use `/events/YYYY/slug/` with the start year. Archives include every overlapping period. For example, the January 1, 2027 archive links to `/events/2026/silvensa/`.

Keep existing entries in `src/permalinks.ts` unchanged when editing a published event. For new IDs, `src/paths.ts` proposes a unique English slug. Record the chosen path in the registry before publication. Regenerate the static build when publishing a new snapshot.

## Color palette

The interface and map use colors inspired by [MensaTubes](https://mensa-mtl-labs.github.io/mensatubes/). The beginning of `src/style.css` defines surface and text colors. Primary actions pair the brand color `#FAAA00` with black text. Links and small text use theme-specific shades for contrast.

## Five-minute walkthrough

1. Sign in, open the European gathering in Villach, and check its schedule, venue, and spoken languages.
2. Share the event using the inline panel. Search for Prague, switch to the map and calendar, and select two dates to filter by a range. Open an event and use **Back** to return to the previous view.
3. Select a map marker to show only its events below the map. Select it again, choose **Close**, or press Escape within the selection to hide the cards. The floating button opens **Online**, including events without coordinates.
4. Browse replays and organization pages. Change the language in the header while viewing an event. The title and description follow the interface language. If a translation is missing, the portal identifies the displayed language and falls back to English, then to the original. Spoken languages appear separately.
5. Open a shared link in a new private tab, sign in with a demo account, and check that the portal restores the destination.

## Structure and limitations

The [original specification](docs/superpowers/specs/2026-12-20-mensa-world-events-design.md) and [implementation plan](docs/superpowers/plans/2026-12-20-implementation.md) record the initial scope. The [commit plan](docs/commit-plan.md) groups complete files by topic.

- `src/catalog.ts` uses a fixed snapshot of 135 events anchored to December 20, 2026. Ten events predate the snapshot and five have recordings. Dates stay fixed across rebuilds. Refresh the catalog deliberately when preparing a later demo.
- The **Major gatherings** shelf and `/events/?collection=major-gatherings` share the order defined by `majorIds` in `src/catalog.ts`. Category pages continue to list all eligible events.
- `src/gatherings.ts` contains five fictional gatherings and a Saturday evening gala linked to the Canadian gathering, inspired by [international Mensa gatherings](https://www.mensa.org/international-gatherings/), [Mensa Canada gatherings](https://mensa.ca/ag/), and the [Australian Mensa Conference](https://amc.mensa.org.au/). Venues, programs, registration details, and dates are simulated.
- `src/programs.ts` records a snapshot of [EMAG Villach](https://emag2027.mensa.at/), [AMG Malaysia](https://register.myamg2027.com/faq/), [American Mensa’s Atlanta gathering](https://ag.us.mensa.org/), and [IBD Korea](https://ibd.mensa.kr/). The [Korean board minutes](https://mensa.kr/bbs/board.php?bo_table=minutes&wr_id=329) provide the proposed venue and dates. Member access to IBD remains unconfirmed. Verify availability on the organizers’ sites. External registration links lead to real ticketing services.
- Three tentative [AMG tour windows](https://register.myamg2027.com/tours/) link back to the gathering. Proposed destinations are searchable on the parent event. Until meeting points are published, tours use the host country and time zone without a map pin or radius match. Local dates include the final day. Events with no published time appear above the hourly schedule. All seven covers are AI-generated illustrations.
- The [Silvensa 2026 program](https://2026.silvensa.org/en/) provided the dates, venue, host, and languages for the Bergen example. Its start and end times and cover image are illustrative.
- `src/regional.ts` adds 27 local events and three sample trips inspired by [Far and Bright](https://farandbright.org/). Map markers identify departure cities. Mongolia and Bhutan are destinations under consideration. These three itineraries and dates are fictional.
- `src/Portal.tsx` handles views, sharing, organizations, event pages, and filters. Content in four languages ships with the site. Sample registration links point to example.org. All replays use the same [American Mensa introduction to the Mensa Foundation](https://www.youtube.com/watch?v=uW_pD2qesKg). There are no actual recordings of these fictional events.
- `src/Atlas.tsx` uses D3 Geo, TopoJSON, and [world-atlas](https://github.com/topojson/world-atlas) data derived from Natural Earth. The local map supports a flat projection and an orthographic globe. Markers represent city centers without street data. Users can filter several cities in the same country separately. The density view approximates clusters. Event pages link to Google Maps using the location coordinates. GPS coordinates stay in memory and never appear in shared links.
- `src/Calendar.tsx` provides year, month, week, day, and agenda views. Multi-day events appear on each relevant day. The weekly grid shows start times.

The demo uses generated images and sample organization abbreviations. Verify rights and contact information before any official use. All content, schedules, venues, affiliations, and descriptions are illustrative. No listing constitutes an official announcement.

