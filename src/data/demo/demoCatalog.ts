import { languages } from "../../i18n/programLabels.ts";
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
    10,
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
    1,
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
    2,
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
    0,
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
    3,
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
    4,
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
    5,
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
    6,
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
    11,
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
    12,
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
    7,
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
    8,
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
    12,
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
    7,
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
    8,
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
  photo: +photo,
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
    photo: 12,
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
  "Rencontres européennes|European Gathering|欧洲聚会|اللقاء الأوروبي",
  "Congrès national|National Gathering|全国大会|المؤتمر الوطني",
  "Café des langues|Language café|语言咖啡馆|مقهى اللغات",
  "Regards sur la ville|City through a lens|城市摄影|عدسة المدينة",
  "Échecs et stratégies|Chess and strategy|国际象棋策略|الشطرنج والاستراتيجية",
  "Les frontières du cosmos|Edges of the cosmos|宇宙边界|حدود الكون",
  "Randonnée panoramique|Scenic hike|徒步之旅|جولة في الطبيعة",
  "Le club des lecteurs|Readers’ circle|读书会|نادي القراء",
  "Week-end découverte|Discovery weekend|探索周末|عطلة استكشافية",
  "Énigmes en famille|Family puzzles|家庭谜题|ألغاز عائلية",
  "Assemblée des membres|Members’ assembly|会员大会|جمعية الأعضاء",
  "Les coulisses de Mensa|Behind the scenes at Mensa|门萨幕后|خلف كواليس منسا",
];
const onlineTopics = [
  ["Les mystères du cerveau|Inside the brain|大脑的奥秘|أسرار الدماغ", "brain"],
  [
    "L’art du raisonnement|The art of reasoning|推理的艺术|فن الاستدلال",
    "puzzles",
  ],
  [
    "Des puces à l’IA|From chips to AI|从芯片到人工智能|من الرقائق إلى الذكاء الاصطناعي",
    "chip",
  ],
  [
    "Cartographier la Voie lactée|Mapping the Milky Way|绘制银河系地图|رسم خريطة درب التبانة",
    "astronomy",
  ],
  [
    "Lire Borges ensemble|Reading Borges together|共读博尔赫斯|نقرأ بورخيس معاً",
    "books",
  ],
  [
    "Portraits en lumière naturelle|Natural light portraits|自然光人像|صور بالضوء الطبيعي",
    "camera",
  ],
  ["Finales d’échecs|Chess endgames|国际象棋残局|نهايات الشطرنج", "chess"],
  [
    "Créer un jeu de société|Board game design lab|桌游设计|تصميم ألعاب الطاولة",
    7,
  ],
  ["Vivre sur Mars|Living on Mars|火星生活|الحياة على المريخ", 8],
  ["Mémoire et musique|Memory and music|记忆与音乐|الذاكرة والموسيقى", "brain"],
  [
    "Photographier les étoiles|Star photography|星空摄影|تصوير النجوم",
    "astronomy",
  ],
  [
    "La géométrie du tangram|The geometry of tangrams|七巧板几何|هندسة التانغرام",
    "puzzles",
  ],
  [
    "La traduction littéraire|Translating fiction|文学翻译|ترجمة الأدب",
    "books",
  ],
  [
    "Architecture des ordinateurs|Computer architecture|计算机体系结构|بنية الحاسوب",
    "chip",
  ],
  [
    "Les collines en noir et blanc|Hills in monochrome|黑白山景|التلال بالأبيض والأسود",
    "camera",
  ],
  ["Le jeu de go|Getting started with Go|围棋入门|مقدمة في لعبة غو", 7],
  [
    "Réflexes et intuition|Reflexes and intuition|反应与直觉|ردود الفعل والحدس",
    "brain",
  ],
  ["Écrire un polar|Writing a mystery|推理小说创作|كتابة رواية غامضة", "books"],
  [
    "Comment naissent les étoiles|How stars are born|恒星的诞生|كيف تولد النجوم",
    "astronomy",
  ],
  [
    "Observer la lumière|Seeing light differently|观察光线|مراقبة الضوء",
    "camera",
  ],
  [
    "Le paradoxe du joueur|The gambler’s fallacy|赌徒谬误|مغالطة المقامر",
    "puzzles",
  ],
  [
    "Machines et créativité|Machines and creativity|机器与创造力|الآلات والإبداع",
    "chip",
  ],
  ["La science du sommeil|The science of sleep|睡眠科学|علم النوم", "brain"],
  [
    "Voyage au centre de la Terre|Journey to Earth’s core|地心之旅|رحلة إلى مركز الأرض",
    8,
  ],
  ["Le problème du cavalier|The knight’s tour|骑士巡游|جولة الحصان", "chess"],
] as const;
const activityPhotos: Record<number, number | string> = {
  2: 12,
  3: "camera",
  4: "chess",
  5: "astronomy",
  6: "hike",
  7: "books",
  9: "puzzles",
  10: 8,
  11: 7,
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
const activities: Record<number, string> = {
  2: "Changez de table à chaque langue autour d’un café. Les débutants sont bienvenus.|Switch tables to try a new language over coffee. Beginners welcome.|边喝咖啡边换桌练习不同语言，欢迎初学者。|تنقّل بين الطاولات لممارسة لغات مختلفة مع القهوة. نرحب بالمبتدئين.",
  3: "Explorez les reflets en ville et partagez trois clichés. Un téléphone suffit.|Look for reflections on a city walk, then share three shots. A phone is enough.|漫步城市寻找倒影，分享三张照片。手机即可。|اكتشف الانعكاسات في المدينة وشارك ثلاث صور. يكفي هاتفك.",
  4: "Jouez trois parties rapides puis analysez une finale en groupe. Échiquiers fournis.|Play three quick games and analyse an endgame together. Boards provided.|下三局快棋，再一起分析残局。提供棋盘。|العب ثلاث مباريات سريعة ثم حلّل نهاية مباراة مع المجموعة. الرقع متوفرة.",
  5: "Du ciel local aux galaxies lointaines, une séance commentée sous le dôme suivie de questions.|Travel from the local sky to distant galaxies under the dome, followed by a Q&A.|在穹顶下从本地星空走向遥远星系，随后自由提问。|رحلة تحت القبة من سماء المدينة إلى المجرات البعيدة تليها أسئلة.",
  6: "Une boucle à pied avec pauses photo et lecture de carte en petits groupes.|Follow a circular trail with photo stops and a small-group map reading challenge.|沿环线徒步，途中拍照并分组挑战读图。|مسار دائري مع توقف للتصوير وتحدي قراءة الخرائط.",
  7: "Apportez un livre traduit dans votre langue et comparez les premières pages.|Bring a book translated into your language and compare opening pages.|带来一本译作，比较不同语言的开篇。|أحضر كتاباً مترجماً إلى لغتك وقارن الصفحات الأولى.",
  8: "Visite du centre historique, marché et dîner partagé. Chaque membre réserve son hébergement.|Explore the old town and market before a shared dinner. Arrange your own accommodation.|参观老城和市场后共进晚餐，住宿自理。|جولة في المدينة القديمة والسوق ثم عشاء جماعي. الإقامة على نفقة المشاركين.",
  9: "En binômes, inventez des silhouettes de tangram puis défiez une autre équipe.|Design tangram silhouettes in pairs and challenge another team.|两人一组设计七巧板图案，挑战另一队。|صمّموا أشكال التانغرام في أزواج وتحدّوا فريقاً آخر.",
  10: "Bilan des projets de la section et choix des prochaines activités avec les bénévoles.|Review local projects and plan upcoming activities with volunteers.|回顾本地项目，与志愿者规划活动。|راجع المشاريع المحلية وخطط للأنشطة مع المتطوعين.",
  11: "Découvrez comment les bénévoles préparent une soirée jeux et proposez votre propre activité.|See how volunteers run a games night and pitch your own activity.|了解志愿者如何组织游戏之夜，并提出你的活动。|اكتشف كيف ينظّم المتطوعون أمسية ألعاب واقترح نشاطك.",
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
      format = visit ? 0 : slot >= 90 ? 2 : slot >= 65 ? 1 : 0;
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
        ? "Une présentation suivie de questions et de discussions en petits groupes à distance.|Join a live presentation followed by questions and small group discussions online.|在线讲座后设有问答和分组讨论。|عرض مباشر تليه أسئلة ونقاشات ضمن مجموعات صغيرة."
        : activities[category]);
    const photo =
      visit?.photo ??
      gathering?.photo ??
      webinar?.[1] ??
      activityPhotos[category] ??
      p.photo;
    const original =
      gathering || visit
        ? "en"
        : i % 11 === 7
          ? "zh"
          : i % 9 === 4
            ? "fr"
            : "en";
    const texts: Record<string, { title: string; description: string }> = {};
    languages.forEach((lang, j) => {
      if (visit || gathering || i % 5 !== 4 || lang === original)
        texts[lang] = {
          title:
            title.split("|")[j] + (visit && !tour ? " · " + visit.venue : ""),
          description: description.split("|")[j],
        };
    });
    return {
      source: { kind: "fictional" },
      allDay: false,
      locationKind: remote ? "online" : "city",
      parentId: gathering?.parentId,
      registration:
        !gathering?.parentId && i < 90 && (gathering || i % 3 === 0)
          ? "https://example.org/?event=mwe-" + (101 + i)
          : undefined,
      englishTitle: title.split("|")[1],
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
      langs:
        gathering?.langs ??
        (tour
          ? ["en"]
          : remote
            ? ["en", i % 3 ? "fr" : "ar"]
            : [...new Set([p.lang, "en"])]),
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
        photo === "chess"
          ? "Chess"
          : photo === "camera"
            ? "Photo"
            : ["chip", "brain", "astronomy"].includes(String(photo))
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
  photo: "bergen",
  updated: anchor,
  registration: undefined,
  video: undefined,
  videoDate: 0,
  tag: "Mensa",
  texts: {
    en: {
      title: "Silvensa",
      description:
        "Celebrate the new year in Bergen with Mensa Norway. Explore the historic waterfront, take the funicular up Mount Fløyen and join fellow members for quizzes, workshops and a New Year’s Eve celebration. This demo uses illustrative arrival and departure times.",
    },
    fr: {
      title: "Silvensa",
      description:
        "Passez le Nouvel An à Bergen avec Mensa Norvège. Découvrez les quais historiques, prenez le funiculaire du mont Fløyen et retrouvez les membres pour des quiz, des ateliers et le réveillon. Les heures d’arrivée et de départ sont fictives.",
    },
    zh: {
      title: "Silvensa",
      description:
        "与挪威门萨在卑尔根迎接新年。漫步历史码头，乘缆车登上弗洛伊恩山，参加问答、工作坊和跨年晚会。抵达和离开时间仅供演示。",
    },
    ar: {
      title: "Silvensa",
      description:
        "استقبل العام الجديد في برغن مع منسا النرويج. استكشف الميناء التاريخي واصعد جبل فلوين بالقطار الجبلي وشارك في المسابقات وورش العمل واحتفال رأس السنة. أوقات الوصول والمغادرة افتراضية.",
    },
  },
};
const published = programs.map((program): EventItem => {
  const place = cities.find((p) => p.key === program.city)!;
  const zone = place.zone;
  const texts = Object.fromEntries(
    languages.map((lang, j) => [
      lang,
      {
        title: program.title.split("|")[j],
        description: program.description.split("|")[j],
      },
    ]),
  );
  return {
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
export const snapshot: CatalogSnapshot = {
  cities,
  organizations: [
    ...places
      .filter((p) => p.site)
      .map((p) => ({
        id: p.code,
        kind: "national" as const,
        country: p.code,
        site: p.site,
      })),
    ...Object.entries(orgs).map(([id, name]) => ({
      id,
      name,
      kind: id === "SIG" ? ("sig" as const) : ("international" as const),
      site: sites[id],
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
