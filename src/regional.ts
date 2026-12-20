// Additional fictional local events, in display-independent ID order.
type Visit = {
  city: string;
  category: number;
  venue: string;
  photo?: string;
  tour?: { days: number; title: string; description: string };
};
export const visits: Visit[] = [
  { city: "KR", category: 3, venue: "Gyeongbokgung", photo: "seoul" },
  { city: "DE-MUC", category: 8, venue: "Marienplatz", photo: "munich" },
  { city: "US-CHI", category: 3, venue: "Riverwalk", photo: "chicago" },
  {
    city: "BO",
    category: 8,
    venue: "Santa Cruz de la Sierra",
    photo: "uyuni",
    tour: {
      days: 10,
      title:
        "Au cœur de l’Amérique du Sud|Heart of South America|南美腹地之旅|في قلب أمريكا الجنوبية",
      description:
        "Circuit de démonstration inspiré de Far and Bright. Depuis Santa Cruz, cap sur Sucre et le salar d’Uyuni en Bolivie, puis Asunción au Paraguay et les chutes d’Iguazú. Consultez le site de l’organisateur pour les dates et modalités réelles.|A sample itinerary inspired by Far and Bright. Travel from Santa Cruz to Sucre and Bolivia’s Uyuni salt flats, then on to Asunción in Paraguay and Iguazú Falls. Check the organiser’s website for actual dates and arrangements.|受 Far and Bright 启发的模拟行程。从圣克鲁斯前往苏克雷和乌尤尼盐沼，途经巴拉圭亚松森，最后抵达伊瓜苏瀑布。实际安排请查看主办方网站。|مسار تجريبي من سانتا كروز إلى سوكري ومسطحات أويوني الملحية في بوليفيا ثم أسونسيون في باراغواي وشلالات إيغواسو. راجع موقع المنظّم للمواعيد الفعلية.",
    },
  },
  { city: "MY", category: 2, venue: "KLCC", photo: "kl" },
  { city: "DE-HAM", category: 3, venue: "Speicherstadt", photo: "hamburg" },
  { city: "JP", category: 7, venue: "Okazaki" },
  { city: "US-SFO", category: 6, venue: "Presidio", photo: "san-francisco" },
  { city: "SG", category: 3, venue: "Gardens by the Bay", photo: "singapore" },
  { city: "DE", category: 8, venue: "Brandenburger Tor", photo: "berlin" },
  { city: "US-BOS", category: 8, venue: "Beacon Hill", photo: "boston" },
  { city: "IN", category: 4, venue: "Bandra" },
  { city: "KR", category: 9, venue: "Mapo" },
  { city: "US", category: 7, venue: "Bryant Park" },
  {
    city: "MN",
    category: 8,
    venue: "Ulaanbaatar",
    photo: "mongolia",
    tour: {
      days: 9,
      title:
        "Mongolie · À travers la steppe|Mongolia · Across the steppe|蒙古草原之旅|منغوليا · عبر السهوب",
      description:
        "La Mongolie fait partie des destinations à l’étude chez Far and Bright. Ce scénario fictif associe découverte d’Oulan-Bator, promenade à cheval et nuits en yourte dans la steppe.|Far and Bright is considering Mongolia. This fictional route combines a walk through Ulaanbaatar with horseback riding and overnight stays in traditional gers on the steppe.|蒙古是 Far and Bright 正在考虑的目的地。模拟行程包括乌兰巴托漫步、骑马和草原蒙古包住宿。|منغوليا وجهة قيد الدراسة. يتضمن هذا البرنامج الافتراضي جولة في أولان باتور وركوب الخيل والمبيت في خيام السهوب.",
    },
  },
  { city: "DE-MUC", category: 4, venue: "Schwabing" },
  { city: "MY", category: 7, venue: "Bukit Bintang" },
  { city: "US-CHI", category: 11, venue: "Lincoln Park" },
  { city: "SG", category: 9, venue: "Queenstown" },
  { city: "DE-HAM", category: 2, venue: "Altona" },
  { city: "IN", category: 3, venue: "Marine Drive" },
  { city: "US-SFO", category: 5, venue: "Golden Gate Park" },
  {
    city: "BT",
    category: 8,
    venue: "Paro",
    photo: "bhutan",
    tour: {
      days: 8,
      title:
        "Bhoutan · Les vallées de l’Himalaya|Bhutan · Himalayan valleys|不丹山谷之旅|بوتان · وديان الهيمالايا",
      description:
        "Le Bhoutan est une piste à l’étude chez Far and Bright. Pour la démo, le groupe part de Paro, visite Thimphou et découvre les sentiers autour du monastère du Nid du Tigre.|Bhutan is under consideration at Far and Bright. In this fictional itinerary the group leaves Paro for Thimphu and explores the trails around Tiger’s Nest Monastery.|不丹是 Far and Bright 正在考虑的目的地。模拟行程从帕罗到廷布，探索虎穴寺周边的步道。|بوتان وجهة قيد الدراسة. تبدأ الرحلة الافتراضية من بارو إلى تيمفو وتشمل مسارات حول دير عش النمر.",
    },
  },
  { city: "DE", category: 5, venue: "Prenzlauer Berg" },
  { city: "KR", category: 4, venue: "Jongno" },
  { city: "JP", category: 2, venue: "Gion" },
  { city: "US-BOS", category: 9, venue: "Back Bay" },
  { city: "MY", category: 11, venue: "Bangsar" },
  { city: "DE-MUC", category: 6, venue: "Isarauen" },
  { city: "SG", category: 7, venue: "Bras Basah" },
];
