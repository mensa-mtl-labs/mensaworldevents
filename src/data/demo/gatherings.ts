import { copy, type Localized } from "./texts.ts";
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
  photo: string;
  venue: string;
  title: Localized;
  description: Localized;
  langs: string[];
};
export const gatherings: Record<number, Gathering | undefined> = {
  103: {
    date: "2027-03-19",
    host: "BR",
    international: true,
    co: "AR",
    days: 4,
    photo: "rio.jpg",
    venue: "Casa da Baía",
    langs: ["pt", "es", "en"],
    title: copy("glamGatheringOfLatinAmericanMensas"),
    description: copy("exploreMusicMemoryAndLanguageInRio"),
  },
  113: {
    date: "2027-06-11",
    host: "CA",
    days: 3,
    photo: "board-games.png",
    venue: "Maison des rencontres",
    langs: ["fr", "en"],
    title: copy("mensaCanadaNationalGathering"),
    description: copy("meetInMontrealForABilingualGames"),
  },
  120: {
    date: "2027-07-23",
    host: "AU",
    days: 3,
    photo: "sydney.png",
    venue: "Harbour Exchange",
    langs: ["en"],
    title: copy("amcAustralianMensaConference"),
    description: copy("membersExhibitTheirInventionsInSydneyChoose"),
  },
  124: {
    date: "2027-09-03",
    host: "SE",
    days: 2,
    photo: "anniversary.jpg",
    venue: "Skeppsholmen Hall",
    langs: ["sv"],
    title: copy("mensaSwedenAnniversary"),
    description: copy("meetEarlyMembersInStockholmJoinThe"),
  },
  134: {
    date: "2027-10-15",
    host: "FR",
    days: 3,
    photo: "paris.png",
    venue: "Maison des arts",
    langs: ["fr"],
    title: copy("mensaFranceNationalGathering"),
    description: copy("exploreParisianCoveredPassagesDesignAPuzzle"),
  },
  143: {
    date: "2027-06-12",
    parentId: "mwe-113",
    startHour: 19,
    endHour: 23,
    host: "CA",
    days: 1,
    photo: "anniversary.jpg",
    venue: "Salle du Canal",
    langs: ["fr", "en"],
    title: copy("mensaCanadaAnniversaryGala"),
    description: copy("joinFellowGatheringAttendeesOnSaturdayEvening"),
  },
};
