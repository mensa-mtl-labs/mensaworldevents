// Fictional editions. Keys correspond to the stable mwe-### identifiers.
type Gathering = {
  host: string;
  international?: boolean;
  co?: string;
  days: number;
  photo: number | string;
  venue: string;
  title: string;
  description: string;
  langs: string[];
};
export const gatherings: Record<number, Gathering | undefined> = {
  101: {
    host: "CZ",
    international: true,
    co: "INT",
    days: 5,
    photo: "prague",
    venue: "Vltava Forum",
    langs: ["en", "cs"],
    title:
      "EMAG · Rencontres européennes de Mensa|EMAG · European Mensas Annual Gathering|EMAG · 欧洲门萨年会|EMAG · اللقاء السنوي لجمعيات منسا الأوروبية",
    description:
      "Cinq jours à Prague. Composez votre programme entre ateliers de logique, visites des coulisses de l’horloge astronomique et jeux de nuit. Les délégations se retrouvent pour un dîner sur la Vltava.|Five days in Prague. Choose between logic workshops, a behind-the-scenes tour of the astronomical clock and late-night games. Meet the other delegations over dinner on the Vltava.|在布拉格度过五天，参加逻辑工作坊、天文钟探秘和夜间游戏，最后在伏尔塔瓦河上共进晚餐。|خمسة أيام في براغ تضم ورش المنطق وزيارة الساعة الفلكية وألعاباً مسائية وعشاء على نهر فلتافا.",
  },
  102: {
    host: "JP",
    international: true,
    days: 4,
    photo: "kyoto",
    venue: "Kyoto Garden Hall",
    langs: ["en", "ja"],
    title:
      "AMG · Rencontres Mensa Asie-Pacifique|AMG · Asia-Pacific Mensa Gathering|AMG · 亚太门萨聚会|AMG · لقاء منسا لآسيا والمحيط الهادئ",
    description:
      "À Kyoto, initiez-vous au shogi avec les membres japonais. Au programme aussi, robotique, promenade à l’aube à Arashiyama et soirée des cultures du Pacifique.|Learn shogi with Japanese members in Kyoto. Join a robotics lab, walk through Arashiyama at dawn and bring a performance to the Pacific cultural night.|在京都学习将棋，参加机器人工作坊，清晨漫步岚山，在太平洋文化之夜登台。|تعلّم الشوغي في كيوتو وشارك في مختبر الروبوتات وجولة فجرية في أراشيياما وأمسية ثقافية.",
  },
  103: {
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
  108: {
    host: "US",
    days: 5,
    photo: 6,
    venue: "Hudson Conference Center",
    langs: ["en"],
    title:
      "Congrès annuel d’American Mensa|American Mensa Annual Gathering|美国门萨年会|التجمع السنوي لمنسا الأمريكية",
    description:
      "À New York, choisissez parmi plusieurs cycles de conférences, testez des jeux inédits et rencontrez les groupes d’intérêt au salon des SIG.|Pick a speaker track, play-test new board games and meet special interest groups at the SIG fair in New York.|在纽约听专题讲座，试玩桌游，结识兴趣小组。|اختر محاضراتك وجرّب ألعاب الطاولة وتعرّف على مجموعات الاهتمام في نيويورك.",
  },
  113: {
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
    host: "CA",
    days: 2,
    photo: "anniversary",
    venue: "Salle du Canal",
    langs: ["fr", "en"],
    title:
      "Gala anniversaire de Mensa Canada|Mensa Canada Anniversary Gala|加拿大门萨周年晚会|حفل ذكرى تأسيس منسا كندا",
    description:
      "Partagez vos souvenirs au micro ouvert avant le gala. Le lendemain, échangez vos anciens bulletins autour d’un café.|Share a memory at the open mic before the gala. Bring old newsletters to exchange over coffee the next day.|晚会前分享回忆，次日喝咖啡交换旧会刊。|شارك ذكرياتك قبل الحفل وتبادل النشرات القديمة في اليوم التالي.",
  },
};
