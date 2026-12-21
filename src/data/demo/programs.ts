import { copy, type Localized } from "./texts.ts";
import type { ProgramDetails } from "../../catalog/catalogModel.ts";
type Program = ProgramDetails & {
  id: string;
  city: string;
  national?: boolean;
  venue?: string;
  langs?: string[];
  co?: string;
  photo: string;
  title: Localized;
  description: Localized;
  official: string;
  parentId?: string;
};
const tour = {
  parentId: "mwe-102",
  city: "MY-PUT",
  status: "planned",
  booking: "upcoming",
  official: "https://register.myamg2027.com/tours/",
  description: copy("datesAreTentativeDestinationsAndMeetingPoints"),
  conditions: copy("registrationIsScheduledFor1March2027"),
} as const;

export const programs: Program[] = [
  {
    id: "mwe-101",
    city: "AT",
    venue: "Congress Center Villach · Europaplatz 1",
    langs: ["en"],
    from: "2027-07-28",
    to: "2027-08-01",
    photo: "villach.jpg",
    title: copy("emagEuropeanMensaAnnualGathering"),
    description: copy("meetInVillachForWorkshopsMuseumVisits"),
    destinations: ["Klagenfurt", "Graz", "Ljubljana", "Venice"],
    conditions: copy("membersWorldwideAreWelcomeCheckTheRegistration"),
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
    photo: "putrajaya.jpg",
    verifiedOn: "2026-12-21",
    agendaSource: "https://register.myamg2027.com/product/early-bird/",
    agenda: [
      {
        date: "2027-10-07",
        label: copy("welcomeDinner"),
      },
      {
        date: "2027-10-08",
        label: copy("buffetLunch"),
      },
      {
        date: "2027-10-09",
        label: copy("buffetLunchAndGalaDinner"),
      },
      {
        date: "2027-10-10",
        label: copy("gatheringEndsOptionalDayToursPendingConfirmation"),
      },
    ],
    pricing: {
      currency: "MYR",
      deadline: "2026-12-31T23:59:00+08:00",
      rates: [
        { label: copy("member"), amount: 799 },
        { label: copy("guest"), amount: 899 },
        {
          label: copy("memberUnder12"),
          amount: 499,
        },
        {
          label: copy("guestUnder12"),
          amount: 599,
        },
      ],
      terms: copy("memberRatesRequireAnActiveMembershipEarly"),
    },
    title: copy("amgAsiaPacificMensaGathering"),
    description: copy("kampungMensaBringsMembersAndGuestsTogether"),
    destinations: ["Taman Negara", "Ipoh & Penang", "Borneo", "Langkawi"],
    conditions: copy("everyoneNeedsATicketChildrenMustStay"),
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
    photo: "incheon.jpg",
    title: copy("ibdInternationalBoardOfDirectors"),
    description: copy("mensaKoreaPlansToHostTheInternational"),
    conditions: copy("checkWithMensaKoreaWhetherMembersMay"),
    status: "planned",
    booking: "unknown",
    official: "https://ibd.mensa.kr/",
  },
  {
    ...tour,
    id: "mwe-233",
    from: "2027-10-04",
    to: "2027-10-06",
    photo: "amg-forest.jpg",
    title: copy("amgPreEventTours"),
  },
  {
    ...tour,
    id: "mwe-234",
    from: "2027-10-10",
    to: "2027-10-10",
    photo: "amg-food.jpg",
    title: copy("amgDayTours"),
  },
  {
    ...tour,
    id: "mwe-235",
    from: "2027-10-11",
    to: "2027-10-15",
    photo: "amg-island.jpg",
    title: copy("amgPostEventTours"),
  },
  {
    id: "mwe-108",
    city: "US-ATL",
    national: true,
    from: "2027-06-30",
    to: "2027-07-04",
    photo: "atlanta.jpg",
    title: copy("agUSAmericanMensaAnnualGathering"),
    description: copy("joinAmericanMensaInAtlantaForFive"),
    conditions: copy("checkTheOfficialSiteForVenueAnd"),
    status: "confirmed",
    booking: "unknown",
    official: "https://ag.us.mensa.org/",
  },
];
