import { copy, type Localized } from "./texts.ts";
// Additional fictional local events, in display-independent ID order.
type Visit = {
  city: string;
  category: number;
  venue: string;
  photo?: string;
  tour?: { days: number; title: Localized; description: Localized };
};
export const visits: Visit[] = [
  { city: "KR", category: 3, venue: "Gyeongbokgung", photo: "seoul.jpg" },
  { city: "DE-MUC", category: 8, venue: "Marienplatz", photo: "munich.jpg" },
  { city: "US-CHI", category: 3, venue: "Riverwalk", photo: "chicago.jpg" },
  {
    city: "BO",
    category: 8,
    venue: "Santa Cruz de la Sierra",
    photo: "uyuni.jpg",
    tour: {
      days: 10,
      title: copy("heartOfSouthAmerica"),
      description: copy("aSampleItineraryInspiredByFarAnd"),
    },
  },
  { city: "MY", category: 2, venue: "KLCC", photo: "kl.jpg" },
  { city: "DE-HAM", category: 3, venue: "Speicherstadt", photo: "hamburg.jpg" },
  { city: "JP", category: 7, venue: "Okazaki" },
  {
    city: "US-SFO",
    category: 6,
    venue: "Presidio",
    photo: "san-francisco.jpg",
  },
  {
    city: "SG",
    category: 3,
    venue: "Gardens by the Bay",
    photo: "singapore.jpg",
  },
  { city: "DE", category: 8, venue: "Brandenburger Tor", photo: "berlin.jpg" },
  { city: "US-BOS", category: 8, venue: "Beacon Hill", photo: "boston.jpg" },
  { city: "IN", category: 4, venue: "Bandra" },
  { city: "KR", category: 9, venue: "Mapo" },
  { city: "US", category: 7, venue: "Bryant Park" },
  {
    city: "MN",
    category: 8,
    venue: "Ulaanbaatar",
    photo: "mongolia.jpg",
    tour: {
      days: 9,
      title: copy("mongoliaAcrossTheSteppe"),
      description: copy("farAndBrightIsConsideringMongoliaThis"),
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
    photo: "bhutan.jpg",
    tour: {
      days: 8,
      title: copy("bhutanHimalayanValleys"),
      description: copy("bhutanIsUnderConsiderationAtFarAnd"),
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
