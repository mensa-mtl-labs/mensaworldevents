# Mensa World Events

Mensa World Events is a static demo of a worldwide event directory for Mensa members. Members can search by location and date, browse a map or calendar, and discover online events and recordings.

**Sign-in is simulated. All files and demo data are public.** Use `demo`, `membre`, or `guest` with the sample password `world`. Never enter real credentials. The demo has no backend, remote accounts, live registration, or tracking cookies.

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

Each push to the default branch runs the unit tests, prerenders the site, and publishes only `dist/client`. GitHub supplies the base path for both root and project sites. Set `BASE_PATH` to reproduce that path locally. Links such as `?id=mwe-101` work without server rewrites. The workflow requires no personal access token. Demo data remains public.

## Color palette

The interface and map use colors inspired by [MensaTubes](https://mensa-mtl-labs.github.io/mensatubes/). The beginning of `src/style.css` defines surface and text colors. Primary actions pair the brand color `#FAAA00` with black text. Links and small text use theme-specific shades for contrast.

## Five-minute walkthrough

1. Sign in, open the European gathering in Prague, and check its schedule, venue, and spoken languages.
2. Share the event using the inline panel. Search for Prague, switch to the map and calendar, and select two dates to filter by a range. Open an event and use **Back** to return to the previous view.
3. Select a map marker to show only its events below the map. Select it again, choose **Close**, or press Escape within the selection to hide the cards. The floating button opens **Online**, including events without coordinates.
4. Browse replays and organization pages. Change the language in the header while viewing an event. The title and description follow the interface language. If a translation is missing, the portal identifies the displayed language and falls back to English, then to the original. Spoken languages appear separately.
5. Open a shared link in a new private tab, sign in with a demo account, and check that the portal restores the destination.

## Structure and limitations

The [original specification](docs/superpowers/specs/2026-12-20-mensa-world-events-design.md) and [implementation plan](docs/superpowers/plans/2026-12-20-implementation.md) record the initial scope. The [commit plan](docs/commit-plan.md) groups complete files by topic.

- `src/catalog.ts` generates 130 events relative to the build date. Ten are past events, five of which have a video. Rebuild to refresh the rolling twelve-month window. Identifiers remain stable as dates move.
- `src/gatherings.ts` contains nine fictional editions inspired by [international Mensa gatherings](https://www.mensa.org/international-gatherings/), [Mensa Canada gatherings](https://mensa.ca/ag/), and the [Australian Mensa Conference](https://amc.mensa.org.au/). A gathering starts every six weeks beginning on the first Friday after the build. Venues, programs, registration details, and dates are simulated.
- `src/regional.ts` adds 27 local events and three sample trips inspired by [Far and Bright](https://farandbright.org/). Map markers identify departure cities. Mongolia and Bhutan are destinations under consideration. All itineraries and dates in the demo are fictional.
- `src/Portal.tsx` handles views, sharing, organizations, event pages, and filters. Content in four languages ships with the site. Sample registration links point to example.org. All replays use the same [American Mensa introduction to the Mensa Foundation](https://www.youtube.com/watch?v=uW_pD2qesKg). There are no actual recordings of these fictional events.
- `src/Atlas.tsx` uses D3 Geo, TopoJSON, and [world-atlas](https://github.com/topojson/world-atlas) data derived from Natural Earth. The local map supports a flat projection and an orthographic globe. Markers represent city centers without street data. Users can filter several cities in the same country separately. The density view approximates clusters. Event pages link to Google Maps using the location coordinates. GPS coordinates stay in memory and never appear in shared links.
- `src/Calendar.tsx` provides year, month, week, day, and agenda views. Multi-day events appear on each relevant day. The weekly grid shows start times.

The demo uses generated images and sample organization abbreviations. Verify rights and contact information before any official use. All content, schedules, venues, affiliations, and descriptions are illustrative. No listing constitutes an official announcement.

