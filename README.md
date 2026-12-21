# Mensa World Events

Mensa World Events is a static demo of a worldwide event directory for Mensa members. Members can search by location and date, browse a map or calendar, and discover online events and recordings.

**Sign-in is simulated. All files and demo data are public.** Use `demo`, `membre`, or `guest` with the sample password `world`. Never enter real credentials. The demo has no backend, remote accounts, on-site registration, or tracking cookies.

The portal only lists events. Registration, attendance and recordings are managed on external sites. Demo registration URLs can be placeholders.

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
| In Person | `/in-person/?city=munich-de&radius=100&zoom=3&lat=48&lng=11` |
| Calendar | `/calendar/?mode=week&date=2027-01-01&from=2026-12-28&to=2027-01-01` |
| Online | `/online/`, `/online/replays/` |
| Directory and profile | `/organizations/`, `/organizations/far-and-bright/` |
| Country and category | `/countries/germany/`, `/categories/games/` |

The path identifies the page. Search parameters carry filters, including `q`, `continent`, `organization`, `category`, `format`, `language`, `tag`, `timezone`, `hour`, `days`, `price`, `duration`, and `archive`. Country, language, category, weekday, and format accept comma-separated choices. Use `sort=latest` or `sort=date` and `page=2&perPage=12` for paginated results. Event lists and the organization directory offer 12, 24 (default), 48 or 96 results per page. Changing the page size returns to the first page. Map markers still cover all matching events. The calendar date identifies the visible period independently of the filter range. Map coordinates describe the viewport. Personal GPS coordinates stay in memory.

### Event permalinks

Use the local start and the last occupied day in the event time zone. A single day uses `/events/YYYY/MM/DD/slug/`, several days in one month use `/events/YYYY/MM/slug/`, and events spanning months use `/events/YYYY/slug/` with the start year. Archives include every overlapping period. For example, the January 1, 2027 archive links to `/events/2026/silvensa/`.

Keep existing entries in `src/navigation/permalinks.ts` unchanged when editing a published event. For new IDs, `src/navigation/paths.ts` proposes a unique English slug. Record the chosen path in the registry before publication. Regenerate the static build when publishing a new snapshot.

## Color palette

The interface and map use colors inspired by [MensaTubes](https://mensa-mtl-labs.github.io/mensatubes/). The beginning of `src/styles/style.css` defines surface and text colors. Primary actions pair the brand color `#FAAA00` with black text. Links and small text use theme-specific shades for contrast.

**In Person** includes physical and hybrid events. The default list covers all countries. Selecting a marker limits the cards to its events. **Use my location** requests browser permission and looks up the country locally using a simplified Natural Earth boundary dataset loaded on demand. Only the country code enters the URL. The country dropdown supports multiple selections. The map frames the main land areas and all catalog cities, crossing the date line when that gives a closer view. Widely separated selections can switch to a flat map. Zoom with the wheel or the zoom buttons. **Fit selection** restores the automatic view after a manual pan or zoom. Border areas and small islands may need manual selection.

**Events**, **Calendar**, **In Person** and **Online** share availability filters. For example, `/online/?language=en,fr&days=sat,sun&price=free` finds free weekend events in either language. An event must overlap a selected weekday inside the requested date range in the chosen time zone. All-day events retain their venue dates. Unsupported filters are suspended in browser history until the visitor returns to a compatible view. Shared URLs include active criteria only. Empty searches suggest individual changes with matching event counts.

Price values are `free`, `paid` and `unknown`. Fictional activities have illustrative price categories. Published programs without pricing information show an unknown price. Event details prioritize linked activities and otherwise recommend up to three upcoming events, excluding other editions of the same series. Organization profiles can feature an upcoming event hosted or co-hosted by that organization, a localized introduction and an external MensaTubes channel.

**Online** includes remote and hybrid sessions. Choose one or more topics to see events matching any of them. Select a topic again to remove it or choose **All** to clear just the topics. Select multiple languages and weekdays, a date range, a start time or a price. The time zone defaults to the browser’s local zone. Search by country or city to override it in the URL. **Reset** next to the result count restores local time and clears the filters. **Replays** includes recordings of in-person events and suspends scheduling filters. Both routes ignore location and distance. Use **Share** on a results page or an individual event page. The MensaTubes link opens the separate video catalog.

## Five-minute walkthrough

1. Sign in, open the European gathering in Villach, and check its schedule, venue, and spoken languages.
2. Share the event using the inline panel. Search for Prague, switch to the map and calendar, and select two dates to filter by a range. Open an event and use **Back** to return to the previous view.
3. Select a map marker to show only its events below the map. Select it again, choose **Close**, or press Escape within the selection to restore the full filtered list. The floating button opens **Online**, including events without coordinates.
4. Browse replays and organization pages. Change the language in the header while viewing an event. The title and description follow the interface language. If a translation is missing, the portal identifies the displayed language and falls back to English, then to the original. Spoken languages appear separately.
5. Open a shared link in a new private tab, sign in with a demo account, and check that the portal restores the destination.

## Source layout

| Directory | Responsibility |
| --- | --- |
| `src/routes/` | TanStack file routes, URL patterns and root document |
| `src/pages/` | Screen components, including the shared catalog and event details |
| `src/app/` | Portal shell, session state and shared controls |
| `src/components/` | Reusable calendar, map, globe and event shelves |
| `src/catalog/` | Event model, validation, indexes, filters, date rules and editorial selection |
| `src/services/` | Catalog loading, source selection and event calendar export |
| `src/data/demo/` | Demo snapshot, gathering programs and regional fixtures |
| `src/navigation/` | Permalinks, static paths, query parsing and browser navigation |
| `src/i18n/` | Locale context, labels and formatting |
| `src/styles/` | Global styles, theme tokens and responsive rules |

Keep the router entry point in `src/router.tsx`. TanStack generates `src/routeTree.gen.ts` from the route files. Add a screen in `src/pages/` and register it in `src/routes/`. Online and replay routes share `OnlinePage`. Country and category routes share `CatalogPage`. Keep modules used by Node tests and prerendering independent of browser APIs.

## Localization

To add an interface language, copy `src/i18n/locales/en.json` into the same directory using a BCP 47 filename such as `es.json`. Set `name` (the menu label), `tag` (the HTML language tag) and `direction` (`ltr` or `rtl`). Translate the values in `ui` and keep the keys. Vite and the Node test suite discover the files automatically. Run the tests and rebuild the static site. Missing interface strings fall back to English.

Organizer text is independent of the interface. The demo provider assembles translated content from `src/data/demo/texts/` and keeps original-only announcements in `src/data/demo/announcements.json`. The catalog accepts language maps for descriptions, registration instructions, program entries and prices. Only add translations supplied by the organizer. An event falls back to English and then its original language.

An organization can supply an optional `registrationGuide` with localized `instructions` and an HTTPS `url`. Scope the instructions to the relevant booking system or event. The examples follow [Mensa Germany's guest membership policy](https://www.mensa.de/about/membership/) and the [AMG Malaysia 2027 FAQ](https://register.myamg2027.com/faq/). Account creation and bookings remain external.

## Time zones

The shared picker searches localized countries, exemplar cities, IANA aliases and cities in the demo catalog. It ignores case and accents. The menu groups locations by their current UTC offset, from west to east. Select a row once to apply a fixed offset. The cities illustrate the offset when the menu opens. A manual selection uses the same offset year-round and stores the signed value in the URL (for example, `timezone=%2B05%3A45`). Choose **My time zone** to restore the browser's seasonal rules and remove the override. Existing links with an IANA identifier retain that zone's seasonal rules.

The offline index in `src/data/timeZones/zones.json` uses IANA tzdb 2026b (`zone.tab` for country associations and `backward` for aliases) and Unicode CLDR 48.0.0 (BCP 47 aliases, localized exemplar cities, metazones and territory data). The picker shows up to three examples per offset, prioritizing CLDR world representatives by the number of territories in their metazone. Territory population breaks ties. Country names come from `Intl.DisplayNames`. A missing translation falls back to English or the IANA city name. The picker offers locations supported by the browser.

Run `node scripts/update-time-zones.mjs` to regenerate the index and `public/unicode-LICENSE.txt` from the pinned upstream releases. This maintenance step requires network access. The build and picker use the checked-in files.

## Search

Try `AMG Malaysia`, `Villach EMAG`, `IBD Korea` or `Mensa Allemagne`. The search box groups suggestions by event, organization and location. Use the arrow keys to select a suggestion, Enter to open it and Escape to dismiss the list. Enter without a selection runs the search. Choosing a location replaces the text with country or city filters. A city selection uses the active radius or defaults to 50 km. Search text stays in the `q` URL parameter until cleared or replaced.

`src/services/searchService.ts` builds an in-memory index once from the loaded snapshot. The portal applies the current date range, view and structured filters first. Every query term must match, in any order. Exact matches rank above prefixes. Words with at least five letters allow one insertion, deletion, substitution or adjacent transposition. Chinese and Arabic also support matches within words. Equal scores favor recurring editions, then retain the input order. Explicit date sorting takes precedence in the listing.

The index includes supplied event texts across languages, venue and destination names, country labels in all four interface languages, hosts, co-hosts, tags and years. It uses no translation service. Country-only tours do not inherit an unconfirmed departure city.

### Future Supabase integration

The static demo sends no search requests. For a larger members-only catalog, move filtering and ranking together into an authenticated database query. A Supabase RPC could combine PostgreSQL full-text search with trigram similarity and return grouped matches. Apply access rules before computing suggestions or counts. Add asynchronous loading, cancellation and error handling at the portal boundary. Keep the URL contract and the search regression cases when comparing database results to the local ranking.

## Catalog architecture

The portal consumes one JSON-compatible snapshot. `src/services/catalogProvider.ts` selects the local object assembled by `src/data/demo/demoCatalog.ts`. `src/services/catalogService.ts` loads it asynchronously and builds the indexes once per service instance. `src/catalog/catalog.ts` connects it to filters, the directory, routing and UI. `src/catalog/catalogIndex.ts` provides lookups by event, organizer, parent and recurring series. It accepts a snapshot directly, so tests and future providers can use the same queries.

`src/catalog/catalogModel.ts` defines the Zod contract and exports inferred TypeScript types. Vite validates the snapshot and editorial IDs before prerendering. The local provider needs no runtime validation bundle. The optional HTTP source loads the schema to validate untrusted JSON. Run `pnpm test` and `pnpm build` when changing the catalog.

- **Identity.** Each edition has a stable event ID. The optional `edition` pairs a series ID with the local start year. For example, Silvensa 2026 ends in 2027. The model currently allows one edition per series per year. An organizer may change between editions.
- **Relationships.** Use `parentId` for activities such as the Canadian gala and AMG tours. A child can precede or follow its parent. The validator rejects missing parents and cycles. Children keep their own dates, location precision and permalink.
- **Cover photos.** Each `photo` field names a standalone JPEG or PNG file in `public/activities/`, including its extension. Cards and event pages center the same image and use CSS `cover`. The original sheets are stored in `assets/source/` and excluded from the static site.
- **Spoken languages.** Fictional events hosted by a national group default to its demo language. Explicit programs take precedence, including bilingual gatherings. Spoken languages are independent of the interface and the translations supplied by organizers. Some announcements are available only in the original language.
- **Dates and places.** Times are epoch milliseconds with an exclusive end. `allDay` preserves complete calendar days in the host time zone. `locationKind` distinguishes city, country and online events. A country-only trip uses its host city for time zone and country context without claiming a meeting point.
- **Provenance.** `source.kind` distinguishes official, provisional, mixed and fictional listings. Nonfictional sources include a URL. Silvensa combines published details with illustrative times. Registration state and editorial ranking are separate from provenance.
- **Organizations.** The directory distinguishes national groups, international organizations and SIGs. Hosting an activity in a country does not create a national group.
- **Languages.** Event texts use language keys and require an original text. The portal uses the selected interface language and falls back to English or the original. Supplemental program labels currently use the four interface languages in French, English, Chinese and Arabic order.

### Replacing the demo provider

The only application module importing demo data is `src/services/catalogProvider.ts`. For a public backend returning the same JSON contract, replace its contents with the following example.

```ts
import { createCatalogService, httpCatalogSource } from "./catalogService.ts";

export const catalogService = createCatalogService(
  httpCatalogSource("https://example.org/catalog"),
);
```

Replace the example URL with an absolute endpoint accessible to both the build process and the browser. The HTTP adapter accepts a custom fetch implementation. It rejects HTTP failures and invalid payloads. Concurrent callers share the same promise. A new call after rejection retries the source. There is no automatic retry or fallback to demo data.

`src/catalog/catalog.ts` awaits the service once during module initialization. The build and each browser tab have independent instances. Keep the published event IDs and paths consistent across both. Changes to static paths require a rebuild. A failed initial load currently stops initialization, so add a recoverable loading screen before enabling a live source.

For a members-only backend, separate the public route manifest from private event data. Create a service per authenticated session, discard it on sign-out, and enforce authorization on the server. Keep private details out of static HTML and client assets.

## Structure and limitations

The [original specification](docs/superpowers/specs/2026-12-20-mensa-world-events-design.md) and [implementation plan](docs/superpowers/plans/2026-12-20-implementation.md) record the initial scope. The [commit plan](docs/commit-plan.md) groups complete files by topic.

- `src/data/demo/demoCatalog.ts` generates a fixed snapshot of 135 events anchored to December 20, 2026. Ten events predate the snapshot and five have recordings. Dates stay fixed across rebuilds. Refresh the catalog deliberately when preparing a later demo.
- The **Major gatherings** shelf and `/events/?collection=major-gatherings` share the order defined by `majorIds` in `src/catalog/editorial.ts`. Category pages continue to list all eligible events.
- `src/data/demo/gatherings.ts` contains five fictional gatherings and a Saturday evening gala linked to the Canadian gathering, inspired by [international Mensa gatherings](https://www.mensa.org/international-gatherings/), [Mensa Canada gatherings](https://mensa.ca/ag/), and the [Australian Mensa Conference](https://amc.mensa.org.au/). Venues, programs, registration details, and dates are simulated.
- `src/data/demo/programs.ts` records a snapshot of [EMAG Villach](https://emag2027.mensa.at/), [AMG Malaysia](https://register.myamg2027.com/faq/), [American Mensa’s Atlanta gathering](https://ag.us.mensa.org/), and [IBD Korea](https://ibd.mensa.kr/). The [Korean board minutes](https://mensa.kr/bbs/board.php?bo_table=minutes&wr_id=329) provide the proposed venue and dates. Member access to IBD remains unconfirmed. Verify availability on the organizers’ sites. External registration links lead to real ticketing services.
- Three tentative [AMG tour windows](https://register.myamg2027.com/tours/) link back to the gathering. Proposed destinations are searchable on the parent event. Until meeting points are published, tours use the host country and time zone without a map pin or radius match. Local dates include the final day. Events with no published time appear above the hourly schedule. All seven covers are AI-generated illustrations.
- The [Silvensa 2026 program](https://2026.silvensa.org/en/) provided the dates, venue, host, and languages for the Bergen example. Its start and end times and cover image are illustrative.
- `src/data/demo/regional.ts` adds 27 local events and three sample trips inspired by [Far and Bright](https://farandbright.org/). Map markers identify departure cities. Mongolia and Bhutan are destinations under consideration. These three itineraries and dates are fictional.
- `src/app/Portal.tsx` provides layout, sharing, filters and session state. `src/pages/EventPage.tsx` displays event details. Content in four languages ships with the site. Sample registration links point to example.org. All replays use the same [American Mensa introduction to the Mensa Foundation](https://www.youtube.com/watch?v=uW_pD2qesKg). There are no actual recordings of these fictional events.
- `src/components/Atlas.tsx` uses D3 Geo, TopoJSON, and [world-atlas](https://github.com/topojson/world-atlas) data derived from Natural Earth. The local map supports a flat projection and an orthographic globe. Markers represent city centers without street data. Users can filter several cities in the same country separately. The country selector groups countries by continent and sorts each group in the interface language. Nearby map markers show the number of matching events. Event pages link to Google Maps using the location coordinates. GPS coordinates stay in memory and never appear in shared links.
- `src/components/Calendar.tsx` provides year, month, week, day, and agenda views. Multi-day events appear on each relevant day. The weekly grid shows start times.

The demo uses generated images and sample organization abbreviations. Verify rights and contact information before any official use. All content, schedules, venues, affiliations, and descriptions are illustrative. No listing constitutes an official announcement.
