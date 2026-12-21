import { copy, demoLanguages, type Localized } from "./texts.ts";
import announcements from "./announcements.json" with { type: "json" };
import type {
  CatalogSnapshot,
  EventItem,
  Place,
} from "../../catalog/catalogModel.ts";
import { day, dateKey } from "../../catalog/catalogDates.ts";
import { programs } from "./programs.ts";
import { gatherings } from "./gatherings.ts";
import { visits } from "./regional.ts";

// Published demo dates stay fixed across deployments so shared URLs remain valid.
export const anchor = Date.parse("2026-12-20");
const basePlaces = [
  [
    "CZ",
    "Prague",
    14.42,
    50.08,
    "Europe/Prague",
    "cs",
    0,
    "prague.jpg",
    "Praha",
    "mensa.cz",
  ],
  [
    "JP",
    "Kyoto",
    135.76,
    35.01,
    "Asia/Tokyo",
    "ja",
    1,
    "kyoto.jpg",
    "Kansai",
    "mensa.jp",
  ],
  [
    "ZA",
    "Cape Town",
    18.42,
    -33.92,
    "Africa/Johannesburg",
    "en",
    2,
    "cape-town.png",
    "Western Cape",
    "mensa.org.za",
  ],
  [
    "FR",
    "Paris",
    2.352,
    48.857,
    "Europe/Paris",
    "fr",
    0,
    "paris.png",
    "Île-de-France",
    "mensa-france.net",
  ],
  [
    "AU",
    "Sydney",
    151.21,
    -33.87,
    "Australia/Sydney",
    "en",
    3,
    "sydney.png",
    "New South Wales",
    "mensa.org.au",
  ],
  [
    "BR",
    "Rio de Janeiro",
    -43.17,
    -22.91,
    "America/Sao_Paulo",
    "pt",
    4,
    "rio.jpg",
    "Rio de Janeiro",
    "mensa.org.br",
  ],
  [
    "MX",
    "Mexico City",
    -99.13,
    19.43,
    "America/Mexico_City",
    "es",
    5,
    "mexico-city.png",
    "CDMX",
    "mensa.org.mx",
  ],
  [
    "US",
    "New York",
    -74,
    40.71,
    "America/New_York",
    "en",
    5,
    "new-york.png",
    "New York",
    "us.mensa.org",
  ],
  [
    "SE",
    "Stockholm",
    18.07,
    59.33,
    "Europe/Stockholm",
    "sv",
    0,
    "stockholm.png",
    "Stockholm",
    "mensa.se",
  ],
  [
    "DE",
    "Berlin",
    13.4,
    52.52,
    "Europe/Berlin",
    "de",
    0,
    "cafe.png",
    "Berlin",
    "mensa.de",
  ],
  [
    "IN",
    "Mumbai",
    72.88,
    19.08,
    "Asia/Kolkata",
    "hi",
    1,
    "board-games.png",
    "Maharashtra",
    "mensaindia.org",
  ],
  [
    "SG",
    "Singapore",
    103.85,
    1.29,
    "Asia/Singapore",
    "zh",
    1,
    "lecture.png",
    "Singapore",
    "mensa.org.sg",
  ],
  [
    "CA",
    "Montréal",
    -73.57,
    45.5,
    "America/Toronto",
    "fr",
    5,
    "cafe.png",
    "Québec",
    "mensa.ca",
  ],
  [
    "AR",
    "Buenos Aires",
    -58.38,
    -34.6,
    "America/Argentina/Buenos_Aires",
    "es",
    4,
    "board-games.png",
    "Buenos Aires",
    "mensa.org.ar",
  ],
  [
    "NZ",
    "Auckland",
    174.76,
    -36.85,
    "Pacific/Auckland",
    "en",
    3,
    "lecture.png",
    "Auckland",
    "mensa.org.nz",
  ],
].map(([code, city, x, y, zone, lang, continent, photo, region, site]) => ({
  code: String(code),
  key: String(code),
  city: String(city),
  x: +x,
  y: +y,
  zone: String(zone),
  lang: String(lang),
  continent: +continent,
  photo: String(photo),
  region: String(region),
  site: "https://www." + String(site),
}));

// A country can have several city markers. Tour stops do not imply a national group.
function destination(
  code: string,
  city: string,
  x: number,
  y: number,
  zone: string,
  lang: string,
  continent: number,
  site = "",
): Place {
  return {
    code,
    key: code,
    city,
    x,
    y,
    zone,
    lang,
    continent,
    site,
    region: city,
    photo: "cafe.png",
  };
}
const places = [
  ...basePlaces,
  destination(
    "AT",
    "Villach",
    13.846,
    46.615,
    "Europe/Vienna",
    "de",
    0,
    "https://www.mensa.at/",
  ),
  destination(
    "NO",
    "Bergen",
    5.322,
    60.398,
    "Europe/Oslo",
    "no",
    0,
    "https://mensa.no/",
  ),
  destination(
    "KR",
    "Seoul",
    126.978,
    37.566,
    "Asia/Seoul",
    "ko",
    1,
    "https://www.mensakorea.org/",
  ),
  destination(
    "MY",
    "Kuala Lumpur",
    101.687,
    3.139,
    "Asia/Kuala_Lumpur",
    "ms",
    1,
    "https://mensa.my/",
  ),
  destination(
    "BO",
    "Santa Cruz de la Sierra",
    -63.18,
    -17.78,
    "America/La_Paz",
    "es",
    4,
  ),
  destination("MN", "Ulaanbaatar", 106.92, 47.92, "Asia/Ulaanbaatar", "mn", 1),
  destination("BT", "Paro", 89.41, 27.43, "Asia/Thimphu", "dz", 1),
];
function city(
  key: string,
  name: string,
  x: number,
  y: number,
  zone: string,
): Place {
  const country = places.find((p) => p.code === key.split("-")[0])!;
  return { ...country, key, city: name, region: name, x, y, zone };
}
const cities = [
  ...places,
  city("MY-PUT", "Putrajaya", 101.733, 2.969, "Asia/Kuala_Lumpur"),
  city("KR-ICN", "Incheon", 126.39, 37.47, "Asia/Seoul"),
  city("DE-MUC", "Munich", 11.58, 48.14, "Europe/Berlin"),
  city("DE-HAM", "Hamburg", 9.99, 53.55, "Europe/Berlin"),
  city("US-ATL", "Atlanta", -84.388, 33.749, "America/New_York"),
  city("US-CHI", "Chicago", -87.63, 41.88, "America/Chicago"),
  city("US-SFO", "San Francisco", -122.42, 37.77, "America/Los_Angeles"),
  city("US-BOS", "Boston", -71.06, 42.36, "America/New_York"),
];
const orgs: Record<string, string> = {
  INT: "Mensa International",
  SIG: "Photography SIG",
  MF: "Mensa Foundation",
  FB: "FarAndBright",
};
const sites: Record<string, string> = {
  FB: "https://farandbright.org/",
  INT: "https://www.mensa.org/",
  MF: "https://www.mensafoundation.org/",
};

const topics = [
  copy("europeanGathering"),
  copy("nationalGathering"),
  copy("languageCafe"),
  copy("cityThroughALens"),
  copy("chessAndStrategy"),
  copy("edgesOfTheCosmos"),
  copy("scenicHike"),
  copy("readersCircle"),
  copy("discoveryWeekend"),
  copy("familyPuzzles"),
  copy("membersAssembly"),
  copy("behindTheScenesAtMensa"),
];
const onlineTopics = [
  [copy("insideTheBrain"), "brain.jpg"],
  [copy("theArtOfReasoning"), "puzzles.jpg"],
  [copy("fromChipsToAI"), "chip.jpg"],
  [copy("mappingTheMilkyWay"), "astronomy.jpg"],
  [copy("readingBorgesTogether"), "books.jpg"],
  [copy("naturalLightPortraits"), "camera.jpg"],
  [copy("chessEndgames"), "chess.jpg"],
  [copy("boardGameDesignLab"), "board-games.png"],
  [copy("livingOnMars"), "lecture.png"],
  [copy("memoryAndMusic"), "brain.jpg"],
  [copy("starPhotography"), "astronomy.jpg"],
  [copy("theGeometryOfTangrams"), "puzzles.jpg"],
  [copy("translatingFiction"), "books.jpg"],
  [copy("computerArchitecture"), "chip.jpg"],
  [copy("hillsInMonochrome"), "camera.jpg"],
  [copy("gettingStartedWithGo"), "board-games.png"],
  [copy("reflexesAndIntuition"), "brain.jpg"],
  [copy("writingAMystery"), "books.jpg"],
  [copy("howStarsAreBorn"), "astronomy.jpg"],
  [copy("seeingLightDifferently"), "camera.jpg"],
  [copy("theGamblerSFallacy"), "puzzles.jpg"],
  [copy("machinesAndCreativity"), "chip.jpg"],
  [copy("theScienceOfSleep"), "brain.jpg"],
  [copy("journeyToEarthSCore"), "lecture.png"],
  [copy("theKnightSTour"), "chess.jpg"],
] as const;
const activityPhotos: Record<number, string> = {
  2: "cafe.png",
  3: "camera.jpg",
  4: "chess.jpg",
  5: "astronomy.jpg",
  6: "hike.jpg",
  7: "books.jpg",
  9: "puzzles.jpg",
  10: "lecture.png",
  11: "board-games.png",
};
const venues = [
  "",
  "",
  "Café Atlas",
  "Studio Lumière",
  "Chess Club",
  "Planetarium",
  "Trailhead",
  "Library",
  "Old Town",
  "Puzzle Lab",
  "Assembly Hall",
  "Clubhouse",
];
const activities: Record<number, Localized> = {
  2: copy("switchTablesToTryANewLanguage"),
  3: copy("lookForReflectionsOnACityWalk"),
  4: copy("playThreeQuickGamesAndAnalyseAn"),
  5: copy("travelFromTheLocalSkyToDistant"),
  6: copy("followACircularTrailWithPhotoStops"),
  7: copy("bringABookTranslatedIntoYourLanguage"),
  8: copy("exploreTheOldTownAndMarketBefore"),
  9: copy("designTangramSilhouettesInPairsAndChallenge"),
  10: copy("reviewLocalProjectsAndPlanUpcomingActivities"),
  11: copy("seeHowVolunteersRunAGamesNight"),
};

// Convert a daytime wall-clock hour in the host city to an instant.
function localStart(midnight: number, hour: number, zone: string) {
  const guess = midnight + hour * 3600000;
  const wall = new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    dateStyle: "short",
    timeStyle: "short",
  })
    .format(guess)
    .replace(" ", "T");
  return guess + (guess - Date.parse(wall + ":00Z"));
}
const hybridSessions = new Set(["mwe-107", "mwe-205", "mwe-207"]);
const remoteInstructions = copy("joinInPersonOrByVideoChoose");
// These sample organizers supplied only the original announcement.
const localAnnouncements: Record<
  number,
  { lang: string; title: string; description: string }
> = announcements;
let onlineIndex = 0;
// Keep demo IDs stable when a published program replaces a generated event.
const publishedIds = new Set(programs.map((p) => p.id));
const scheduled = Array.from({ length: 100 + visits.length }, (_, i) => i)
  .filter((i) => !publishedIds.has("mwe-" + (101 + i)))
  .map((i): EventItem => {
    const visit = visits[i - 100];
    const tour = visit?.tour;
    const archived = i >= 90 && i < 100;
    const slot = (i * 17) % 100,
      format = hybridSessions.has("mwe-" + (101 + i))
        ? 2
        : visit
          ? 0
          : slot >= 90
            ? 2
            : slot >= 65
              ? 1
              : 0;
    const gathering = gatherings[101 + i];
    const p = visit
      ? cities.find((c) => c.key === visit.city)!
      : gathering
        ? places.find((p) => p.code === gathering.host)!
        : basePlaces[i === 20 ? 2 : i % basePlaces.length];
    const remote = format === 1;
    const webinar = remote ? onlineTopics[onlineIndex++] : undefined;
    const category = visit
      ? visit.category
      : gathering
        ? gathering.parentId
          ? 3
          : gathering.international
            ? 0
            : 1
        : remote
          ? 5
          : 2 + ((i * 7 + 2 * Math.floor(i / basePlaces.length)) % 10);
    const org = tour
      ? "FB"
      : i === 15
        ? "FR"
        : remote && i % 2
          ? ["SIG", "MF", "INT", "INT"][Math.floor(i / 2) % 4]
          : p.code;
    const co =
      gathering?.co ??
      (!visit && !gathering && i % 7 === 0 && org !== "INT"
        ? "INT"
        : undefined);
    const place = remote && org !== p.code ? undefined : p;
    const zone = place?.zone || "UTC";
    const offset = visit
      ? 2 + 12 * (i - 100)
      : archived
        ? -(i - 85)
        : 1 + 4 * i;
    const midnight = gathering
      ? Date.parse(gathering.date)
      : anchor + day * offset;
    const start = localStart(
      midnight,
      gathering
        ? (gathering.startHour ?? 10)
        : remote
          ? 16 + (i % 4)
          : 9 + (i % 10),
      zone,
    );
    const duration = (tour ?? gathering)?.days;
    const end = duration
      ? localStart(
          midnight + (duration - 1) * day,
          gathering?.endHour ?? 16,
          zone,
        )
      : start + (category === 8 ? 50 : 1 + (i % 3)) * 3600000;
    const title =
      tour?.title ?? gathering?.title ?? webinar?.[0] ?? topics[category];
    const description =
      tour?.description ??
      gathering?.description ??
      (remote
        ? copy("joinALivePresentationFollowedByQuestions")
        : activities[category]);
    const photo =
      visit?.photo ??
      gathering?.photo ??
      webinar?.[1] ??
      activityPhotos[category] ??
      p.photo;
    const announcement = localAnnouncements[101 + i];
    const national = places.find((place) => place.code === org);
    const langs =
      gathering?.langs ??
      (national
        ? [national.lang]
        : tour
          ? ["en"]
          : ["en", i % 3 ? "fr" : "ar"]);
    const original =
      announcement?.lang ??
      (demoLanguages.includes(langs[0]) ? langs[0] : "en");
    const texts: Record<string, { title: string; description: string }> = {};
    if (announcement) {
      texts[original] = {
        title: announcement.title,
        description: announcement.description,
      };
    } else
      demoLanguages.forEach((lang) => {
        if (visit || gathering || i % 5 !== 4 || lang === original)
          texts[lang] = {
            title: title[lang] + (visit && !tour ? " · " + visit.venue : ""),
            description:
              description[lang] +
              (format === 2 && !archived ? " " + remoteInstructions[lang] : ""),
          };
      });
    return {
      source: { kind: "fictional" },
      price:
        [0, 1, 8].includes(category) || gathering
          ? "paid"
          : i % 7 === 0
            ? "unknown"
            : "free",
      allDay: false,
      locationKind: remote ? "online" : "city",
      parentId: gathering?.parentId,
      registration:
        !gathering?.parentId &&
        !archived &&
        (format === 2 || (i < 90 && (gathering || i % 3 === 0)))
          ? "https://example.org/?event=mwe-" + (101 + i)
          : undefined,
      englishTitle: title.en,
      id: "mwe-" + (101 + i),
      format,
      category,
      org,
      co,
      place,
      start,
      end,
      zone,
      texts,
      original,
      langs,
      photo,
      venue: remote
        ? ""
        : tour
          ? p.city
          : (visit?.venue ?? gathering?.venue ?? venues[category]) +
            " · " +
            p.city,
      updated: Math.min(anchor, start) - day * 2,
      video:
        archived && i % 2 === 0
          ? "https://www.youtube.com/watch?v=uW_pD2qesKg"
          : undefined,
      videoDate: end + day,
      tag:
        photo === "chess.jpg"
          ? "Chess"
          : photo === "camera.jpg"
            ? "Photo"
            : ["chip.jpg", "brain.jpg", "astronomy.jpg"].includes(photo)
              ? "Science"
              : "Mensa",
    };
  });
const bergen = places.find((p) => p.code === "NO")!;
const silvensa: EventItem = {
  id: "mwe-231",
  source: { kind: "mixed", url: "https://2026.silvensa.org/en/" },
  allDay: false,
  locationKind: "city",
  englishTitle: "Silvensa",
  category: 0,
  format: 0,
  org: "NO",
  co: undefined,
  start: Date.parse("2026-12-28T15:00:00+01:00"),
  end: Date.parse("2027-01-01T12:00:00+01:00"),
  place: bergen,
  zone: bergen.zone,
  venue: "Bradbenken 3 · Bergen",
  langs: ["en", "no"],
  original: "en",
  photo: "bergen.jpg",
  updated: anchor,
  registration: undefined,
  video: undefined,
  videoDate: 0,
  tag: "Mensa",
  texts: Object.fromEntries(
    demoLanguages.map((lang) => [
      lang,
      {
        title: copy("silvensaTitle")[lang],
        description: copy("silvensaDescription")[lang],
      },
    ]),
  ),
};
const published = programs.map((program): EventItem => {
  const place = cities.find((p) => p.key === program.city)!;
  const zone = place.zone;
  const texts = Object.fromEntries(
    demoLanguages.map((lang) => [
      lang,
      {
        title: program.title[lang],
        description: program.description[lang],
      },
    ]),
  );
  return {
    price: program.pricing ? "paid" : "unknown",
    program: {
      from: program.from,
      to: program.to,
      conditions: program.conditions,
      destinations: program.destinations,
      verifiedOn: program.verifiedOn,
      agenda: program.agenda,
      agendaSource: program.agendaSource,
      pricing: program.pricing,
      status: program.status,
      booking: program.booking,
      tickets: program.tickets,
    },
    source: {
      kind: program.status === "planned" ? "provisional" : "official",
      url: program.official,
    },
    allDay: true,
    locationKind: program.parentId ? "country" : "city",
    id: program.id,
    englishTitle: texts.en.title,
    texts,
    original: "en",
    langs: program.langs ?? [],
    parentId: program.parentId,
    category: program.parentId ? 8 : program.national ? 1 : 0,
    format: 0,
    org: place.code,
    co: program.co,
    place,
    zone,
    venue: program.venue
      ? program.venue +
        (program.venue.includes(place.city) ? "" : " · " + place.city)
      : program.parentId
        ? ""
        : place.city,
    start: localStart(Date.parse(program.from), 0, zone),
    end: localStart(Date.parse(program.to) + day, 0, zone),
    photo: program.photo,
    updated: anchor,
    registration: undefined,
    video: undefined,
    videoDate: 0,
    tag: "Mensa",
  };
});
const events: EventItem[] = [...scheduled, silvensa, ...published].sort(
  (a, b) => a.id.localeCompare(b.id),
);

const series = [
  { id: "emag", name: "European Mensa Annual Gathering", events: ["mwe-101"] },
  { id: "amg", name: "Asia-Pacific Mensa Gathering", events: ["mwe-102"] },
  {
    id: "glam",
    name: "Gathering of Latin American Mensas",
    events: ["mwe-103"],
  },
  { id: "ag-us", name: "American Mensa Annual Gathering", events: ["mwe-108"] },
  {
    id: "canada",
    name: "Mensa Canada National Gathering",
    events: ["mwe-113"],
  },
  { id: "amc", name: "Australian Mensa Conference", events: ["mwe-120"] },
  {
    id: "france",
    name: "Mensa France National Gathering",
    events: ["mwe-134"],
  },
  { id: "silvensa", name: "Silvensa", events: ["mwe-231"] },
  { id: "ibd", name: "International Board of Directors", events: ["mwe-232"] },
];
const about: Record<string, Localized> = {
  DE: copy("exploreRegionalMeetupsAndOnlineTalksHosted"),
  BR: copy("meetMembersFromBrazilAndAcrossLatin"),
  FB: copy("smallGroupTripsForMensaMembers"),
  SIG: copy("anInternationalInterestGroupForMembersWho"),
};
const highlights: Record<string, number> = {
  AT: 101,
  MY: 102,
  BR: 103,
  US: 108,
  CA: 113,
  AU: 120,
  SE: 124,
  FR: 134,
  NO: 231,
  KR: 232,
  DE: 110,
  JP: 117,
};
const guides: Record<string, { instructions: Localized; url: string }> = {
  DE: {
    instructions: copy("guestGermany"),
    url: "https://www.mensa.de/register-guest-membership/",
  },
  MY: {
    instructions: copy("accountMalaysia"),
    url: "https://register.myamg2027.com/",
  },
};
const channels: Record<string, string> = {
  BR: "mensa-brasil",
  DE: "mensa-in-deutschland",
};
export const snapshot: CatalogSnapshot = {
  cities,
  organizations: [
    ...places
      .filter((p) => p.site)
      .map((p) => ({
        id: p.code,
        kind: "national" as const,
        country: p.code,
        registrationGuide: guides[p.code],
        about: about[p.code],
        featuredEventId: highlights[p.code]
          ? "mwe-" + highlights[p.code]
          : undefined,
        channel: channels[p.code]
          ? "https://mensa-mtl-labs.github.io/mensatubes/channel/" +
            channels[p.code]
          : undefined,
        site: p.site,
      })),
    ...Object.entries(orgs).map(([id, name]) => ({
      id,
      name,
      kind: id === "SIG" ? ("sig" as const) : ("international" as const),
      site: sites[id],
      about: about[id],
    })),
  ],
  series: series.map(({ id, name }) => ({ id, name })),
  events: events.map((event) => {
    const group = series.find((s) => s.events.includes(event.id));
    return group
      ? {
          ...event,
          edition: {
            series: group.id,
            year: Number(dateKey(event.start, event.zone).slice(0, 4)),
          },
        }
      : event;
  }),
};
