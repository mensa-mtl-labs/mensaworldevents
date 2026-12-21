// Fictional editions. Keys correspond to the stable mwe-### identifiers.
type Gathering = {
  host: string;
  international?: boolean;
  co?: string;
  date: string;
  days: number;
  parentId?: string;
  startHour?: number;
  endHour?: number;
  photo: number | string;
  venue: string;
  title: string;
  description: string;
  langs: string[];
};
export const gatherings: Record<number, Gathering | undefined> = {
  103: {
    date: "2027-03-19",
    host: "BR",
    international: true,
    co: "AR",
    days: 4,
    photo: "rio",
    venue: "Casa da Baía",
    langs: ["pt", "es", "en"],
    title:
      "GLAM · Rencontres Mensa d’Amérique latine|GLAM · Gathering of Latin American Mensas|GLAM · 拉丁美洲门萨聚会|GLAM · لقاء جمعيات منسا في أمريكا اللاتينية",
    description:
      "À Rio, explorez les liens entre musique, mémoire et langage. Les ateliers de percussions et le rallye multilingue réunissent les délégations autour de la baie.|Explore music, memory and language in Rio. Join a percussion workshop and team up across languages for a treasure hunt around the bay.|在里约探索音乐、记忆与语言的联系，参加打击乐工作坊和多语种海湾寻宝。|استكشف الموسيقى والذاكرة واللغة في ريو وشارك في ورشة إيقاع ولعبة بحث متعددة اللغات حول الخليج.",
  },
  113: {
    date: "2027-06-11",
    host: "CA",
    days: 3,
    photo: 7,
    venue: "Maison des rencontres",
    langs: ["fr", "en"],
    title:
      "Congrès national de Mensa Canada|Mensa Canada National Gathering|加拿大门萨全国聚会|اللقاء الوطني لمنسا كندا",
    description:
      "Un week-end bilingue à Montréal avec un tournoi de jeux, un parcours dans le Vieux-Montréal et un brunch des nouveaux membres.|Meet in Montréal for a bilingual games tournament, an Old Montréal discovery walk and a newcomers’ brunch.|在蒙特利尔参加双语游戏比赛、老城漫步和新会员早午餐。|لقاء ثنائي اللغة في مونتريال مع بطولة ألعاب وجولة في المدينة القديمة وغداء للأعضاء الجدد.",
  },
  120: {
    date: "2027-07-23",
    host: "AU",
    days: 3,
    photo: 3,
    venue: "Harbour Exchange",
    langs: ["en"],
    title:
      "AMC · Conférence de Mensa Australie|AMC · Australian Mensa Conference|AMC · 澳大利亚门萨大会|AMC · مؤتمر منسا أستراليا",
    description:
      "Une exposition d’inventions ouvre le week-end à Sydney. Deux parcours de conférences précèdent le dîner de gala dans le port.|Members exhibit their inventions in Sydney. Choose between two speaker tracks before a gala dinner overlooking the harbour.|悉尼会员发明展、两组专题演讲和海港晚宴。|معرض ابتكارات في سيدني ومساران للمحاضرات وعشاء يطل على الميناء.",
  },
  124: {
    date: "2027-09-03",
    host: "SE",
    days: 2,
    photo: "anniversary",
    venue: "Skeppsholmen Hall",
    langs: ["sv", "en"],
    title:
      "Anniversaire de Mensa Suède|Mensa Sweden Anniversary|瑞典门萨周年庆|ذكرى تأسيس منسا السويد",
    description:
      "Retrouvez les pionniers de Mensa Suède à Stockholm. Les témoignages et le quiz sur les archives seront aussi diffusés en ligne.|Meet early members in Stockholm. Join the oral history session and archive quiz in the room or via livestream.|在斯德哥尔摩与早期会员见面，也可在线参加口述历史与档案问答。|لقاء مع الأعضاء الأوائل في ستوكهولم ومسابقة من الأرشيف متاحة عبر البث المباشر.",
  },
  134: {
    date: "2027-10-15",
    host: "FR",
    days: 3,
    photo: 0,
    venue: "Maison des arts",
    langs: ["fr", "en"],
    title:
      "Journées nationales de Mensa France|Mensa France National Gathering|法国门萨全国聚会|اللقاء الوطني لمنسا فرنسا",
    description:
      "Un rallye dans les passages couverts de Paris, des ateliers de création d’énigmes et un dîner entre régions.|Explore Parisian covered passages, design a puzzle and join members from across France for dinner.|探索巴黎拱廊，设计谜题，与法国各地会员共进晚餐。|استكشف ممرات باريس وصمّم لغزاً وتناول العشاء مع أعضاء من أنحاء فرنسا.",
  },
  143: {
    date: "2027-06-12",
    parentId: "mwe-113",
    startHour: 19,
    endHour: 23,
    host: "CA",
    days: 1,
    photo: "anniversary",
    venue: "Salle du Canal",
    langs: ["fr", "en"],
    title:
      "Gala anniversaire de Mensa Canada|Mensa Canada Anniversary Gala|加拿大门萨周年晚会|حفل ذكرى تأسيس منسا كندا",
    description:
      "Samedi soir, retrouvez les participants du congrès national pour un dîner anniversaire et un micro ouvert à Montréal.|Join fellow gathering attendees on Saturday evening in Montréal for an anniversary dinner and open mic.|周六晚，与全国聚会的参加者一起在蒙特利尔享用周年晚宴，参加开放麦活动。|انضم إلى المشاركين في اللقاء الوطني مساء السبت في مونتريال لعشاء الذكرى السنوية وفقرة الميكروفون المفتوح.",
  },
};
