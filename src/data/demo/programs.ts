import type { ProgramDetails } from "../../catalog/catalogModel.ts";
type Program = ProgramDetails & {
  id: string;
  city: string;
  national?: boolean;
  venue?: string;
  langs?: string[];
  co?: string;
  photo: string;
  title: string;
  description: string;
  official: string;
  parentId?: string;
};
const tour = {
  parentId: "mwe-102",
  city: "MY-PUT",
  status: "planned",
  booking: "upcoming",
  official: "https://register.myamg2027.com/tours/",
  description:
    "Les dates sont provisoires. Les destinations et points de départ restent à préciser.|Dates are tentative. Destinations and meeting points will be announced later.|日期暂定，目的地和集合地点待公布。|المواعيد مبدئية وستُعلن الوجهات ونقاط اللقاء لاحقاً.",
  conditions:
    "Ouverture prévue le 1er mars 2027. Contactez l’organisation pour participer sans billet AMG.|Registration is scheduled for 1 March 2027. Ask the organizer about joining without an AMG ticket.|预计于2027年3月1日开放报名。无 AMG 门票者请先咨询主办方。|من المقرر فتح التسجيل في 1 مارس 2027. استفسر من المنظم عن المشاركة دون تذكرة AMG.",
} as const;

export const programs: Program[] = [
  {
    id: "mwe-101",
    city: "AT",
    venue: "Congress Center Villach · Europaplatz 1",
    langs: ["en"],
    from: "2027-07-28",
    to: "2027-08-01",
    photo: "villach",
    title:
      "EMAG · Rencontre annuelle européenne de Mensa|EMAG · European Mensa Annual Gathering|EMAG · 欧洲门萨年会|EMAG · لقاء منسا الأوروبي السنوي",
    description:
      "À Villach, alternez ateliers, visites de musées et sports nautiques. Certaines excursions franchiront les frontières italienne et slovène.|Meet in Villach for workshops, museum visits and water sports. Planned excursions extend into Italy and Slovenia.|在菲拉赫参加工作坊、参观博物馆、体验水上运动。计划中的行程还将前往意大利和斯洛文尼亚。|تجمع في فيلاخ لورش العمل وزيارات المتاحف والرياضات المائية. تشمل الرحلات المقترحة إيطاليا وسلوفينيا.",
    destinations: ["Klagenfurt", "Graz", "Ljubljana", "Venice"],
    conditions:
      "Les membres du monde entier sont invités. Consultez les modalités sur le site d’inscription.|Members worldwide are welcome. Check the registration site for participation terms.|欢迎全球会员参加。请查阅报名网站的参与条件。|نرحب بالأعضاء من جميع أنحاء العالم. راجع شروط المشاركة في موقع التسجيل.",
    status: "confirmed",
    booking: "open",
    official: "https://emag2027.mensa.at/",
    tickets: "https://emag2027.eventsnest.com/en/",
  },
  {
    id: "mwe-102",
    city: "MY-PUT",
    venue: "Palm Garden Resort",
    from: "2027-10-07",
    to: "2027-10-10",
    photo: "putrajaya",
    verifiedOn: "2026-12-21",
    agendaSource: "https://register.myamg2027.com/product/early-bird/",
    agenda: [
      {
        date: "2027-10-07",
        label: "Dîner de bienvenue|Welcome dinner|欢迎晚宴|عشاء ترحيبي",
      },
      {
        date: "2027-10-08",
        label: "Déjeuner buffet|Buffet lunch|自助午餐|غداء بوفيه",
      },
      {
        date: "2027-10-09",
        label:
          "Déjeuner buffet et dîner de gala|Buffet lunch and gala dinner|自助午餐与庆典晚宴|غداء بوفيه وعشاء احتفالي",
      },
      {
        date: "2027-10-10",
        label:
          "Fin du rassemblement et excursions facultatives à confirmer|Gathering ends · Optional day tours pending confirmation|聚会结束，另有待确认的一日游|ختام اللقاء ورحلات اختيارية بانتظار التأكيد",
      },
    ],
    pricing: {
      currency: "MYR",
      deadline: "2026-12-31T23:59:00+08:00",
      rates: [
        { label: "Membre|Member|会员|عضو", amount: 799 },
        { label: "Invité|Guest|嘉宾|ضيف", amount: 899 },
        {
          label:
            "Membre de moins de 12 ans|Member under 12|12岁以下会员|عضو دون 12 سنة",
          amount: 499,
        },
        {
          label:
            "Invité de moins de 12 ans|Guest under 12|12岁以下嘉宾|ضيف دون 12 سنة",
          amount: 599,
        },
      ],
      terms:
        "Tarif membre réservé aux adhérents à jour. Billets Early Bird non annulables et non remboursables. Hébergement à réserver séparément.|Member rates require an active membership. Early Bird tickets cannot be cancelled or refunded. Book accommodation separately.|会员价仅限有效会员。早鸟票不可取消或退款。住宿需另订。|سعر العضو يتطلب عضوية سارية. لا يمكن إلغاء تذاكر الحجز المبكر أو استرداد ثمنها. يُحجز السكن بشكل منفصل.",
    },
    title:
      "AMG · Rencontre Mensa Asie-Pacifique|AMG · Asia-Pacific Mensa Gathering|AMG · 亚太门萨聚会|AMG · لقاء منسا لآسيا والمحيط الهادئ",
    description:
      "Kampung Mensa réunit membres et invités à Putrajaya autour de jeux, d’ateliers et de la culture malaisienne.|Kampung Mensa brings members and guests together in Putrajaya for games, workshops and a taste of Malaysian culture.|会员和嘉宾齐聚布城，在 Kampung Mensa 体验游戏、工作坊和马来西亚文化。|يجمع كامبونغ منسا الأعضاء والضيوف في بوتراجايا للألعاب وورش العمل والتعرف على الثقافة الماليزية.",
    destinations: ["Taman Negara", "Ipoh & Penang", "Borneo", "Langkawi"],
    conditions:
      "Inscription individuelle obligatoire, enfants compris. Les enfants doivent être accompagnés d’un parent ou tuteur inscrit. Places limitées pour les invités.|Everyone needs a ticket. Children must stay with a registered parent or guardian. Guest tickets are limited.|所有人均须报名。儿童须由已报名的家长或监护人陪同。嘉宾票数量有限。|التسجيل إلزامي للجميع. يجب أن يرافق الأطفال أحد الوالدين أو وصي مسجل. تذاكر الضيوف محدودة.",
    status: "confirmed",
    booking: "open",
    official: "https://register.myamg2027.com/faq/",
    tickets: "https://register.myamg2027.com/tickets/",
  },
  {
    id: "mwe-232",
    city: "KR-ICN",
    venue: "INSPIRE Resort",
    co: "INT",
    from: "2027-10-21",
    to: "2027-10-24",
    photo: "incheon",
    title:
      "IBD · Conseil international de Mensa|IBD · International Board of Directors|IBD · 门萨国际理事会|IBD · مجلس الإدارة الدولي",
    description:
      "Mensa Corée prévoit d’accueillir la réunion du conseil international à Incheon.|Mensa Korea plans to host the international board meeting in Incheon.|韩国门萨计划在仁川举办国际理事会会议。|تخطط منسا كوريا لاستضافة اجتماع مجلس الإدارة الدولي في إنتشون.",
    conditions:
      "Accès des membres à confirmer auprès de Mensa Corée.|Check with Mensa Korea whether members may attend.|请向韩国门萨确认会员能否参加。|يرجى التأكد من منسا كوريا من إمكانية حضور الأعضاء.",
    status: "planned",
    booking: "unknown",
    official: "https://ibd.mensa.kr/",
  },
  {
    ...tour,
    id: "mwe-233",
    from: "2027-10-04",
    to: "2027-10-06",
    photo: "amg-forest",
    title:
      "AMG · Excursions avant la rencontre|AMG · Pre-event tours|AMG · 会前旅行|AMG · رحلات قبل اللقاء",
  },
  {
    ...tour,
    id: "mwe-234",
    from: "2027-10-10",
    to: "2027-10-10",
    photo: "amg-food",
    title:
      "AMG · Excursions à la journée|AMG · Day tours|AMG · 一日游|AMG · رحلات يومية",
  },
  {
    ...tour,
    id: "mwe-235",
    from: "2027-10-11",
    to: "2027-10-15",
    photo: "amg-island",
    title:
      "AMG · Excursions après la rencontre|AMG · Post-event tours|AMG · 会后旅行|AMG · رحلات بعد اللقاء",
  },
  {
    id: "mwe-108",
    city: "US-ATL",
    national: true,
    from: "2027-06-30",
    to: "2027-07-04",
    photo: "atlanta",
    title:
      "AG US · Congrès annuel d’American Mensa|AG US · American Mensa Annual Gathering|AG US · 美国门萨年会|AG US · التجمع السنوي لمنسا الأمريكية",
    description:
      "American Mensa se retrouve à Atlanta pour cinq jours de conférences, de jeux compétitifs et de rencontres, jusqu’à la fête nationale américaine.|Join American Mensa in Atlanta for five days of talks, competitive games and conversation over the Fourth of July weekend.|美国门萨将在亚特兰大举办为期五天的年会，活动包括讲座、游戏竞赛和交流，持续至美国独立日。|تلتقي منسا الأمريكية في أتلانتا على مدى خمسة أيام من المحاضرات والألعاب التنافسية والنقاشات حتى الرابع من يوليو.",
    conditions:
      "Consultez le site officiel pour les annonces concernant le lieu précis et les inscriptions.|Check the official site for venue and registration updates.|具体地点及报名信息请查阅官网。|راجع الموقع الرسمي لمعرفة مستجدات المكان والتسجيل.",
    status: "confirmed",
    booking: "unknown",
    official: "https://ag.us.mensa.org/",
  },
];
