import { dateKey } from "./catalogDates.ts";
import { z } from "zod";

const text = z.string().trim().min(1);
const url = z.url({ protocol: /^https$/ });
const instant = z.number().int().min(-8640000000000000).max(8640000000000000);
const zones = new Set<string>();
const zone = text.refine((value) => {
  if (zones.has(value)) return true;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    zones.add(value);
    return true;
  } catch {
    return false;
  }
}, "Unknown time zone");
const localized = z
  .record(text, text)
  .refine(
    (values) => Object.keys(values).length > 0,
    "Provide at least one translation",
  );
const photo = z.string().regex(/^[a-zA-Z0-9_-]+\.(jpg|png)$/);
const placeSchema = z.object({
  code: z.string().regex(/^[A-Z]{2}$/),
  key: text,
  city: text,
  region: text,
  x: z.number().min(-180).max(180),
  y: z.number().min(-90).max(90),
  continent: z.int().min(0).max(5),
  zone,
  lang: text,
  photo,
  site: z.union([url, z.literal("")]),
});
const organizationSchema = z.object({
  id: text,
  kind: z.enum(["national", "international", "sig"]),
  name: text.optional(),
  site: url.optional(),
  country: text.optional(),
  featuredEventId: text.optional(),
  channel: url.optional(),
  about: localized.optional(),
  registrationGuide: z.object({ instructions: localized, url }).optional(),
});
const programSchema = z
  .object({
    from: z.iso.date(),
    to: z.iso.date(),
    conditions: localized,
    destinations: z.array(text).optional(),
    verifiedOn: z.iso.date().optional(),
    agendaSource: url.optional(),
    agenda: z
      .array(z.object({ date: z.iso.date(), label: localized }))
      .optional(),
    pricing: z
      .object({
        currency: z.string().regex(/^[A-Z]{3}$/),
        deadline: z.iso.datetime({ offset: true }),
        terms: localized,
        rates: z
          .array(
            z.object({ label: localized, amount: z.number().nonnegative() }),
          )
          .min(1),
      })
      .optional(),
    status: z.enum(["confirmed", "planned", "postponed", "cancelled"]),
    booking: z.enum(["open", "upcoming", "closed", "soldOut", "unknown"]),
    tickets: url.optional(),
  })
  .refine(
    (p) =>
      p.from <= p.to &&
      p.agenda?.every((a) => a.date >= p.from && a.date <= p.to) !== false,
    "Program dates are out of range",
  );

const source = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("fictional") }),
  z.object({ kind: z.enum(["official", "provisional", "mixed"]), url }),
]);
const eventSchema = z.object({
  id: text,
  englishTitle: text,
  price: z.enum(["free", "paid", "unknown"]).optional(),
  format: z.int().min(0).max(2),
  category: z.int().min(0).max(11),
  org: text,
  co: text.optional(),
  parentId: text.optional(),
  edition: z.object({ series: text, year: z.int() }).optional(),
  source,
  allDay: z.boolean(),
  locationKind: z.enum(["city", "country", "online"]),
  place: placeSchema.optional(),
  zone,
  venue: z.string(),
  start: instant,
  end: instant,
  updated: instant,
  texts: z.record(text, z.object({ title: text, description: text })),
  original: text,
  langs: z.array(text),
  photo,
  registration: url.optional(),
  video: url.optional(),
  videoDate: instant,
  tag: text,
  program: programSchema.optional(),
});

export const catalogSchema = z
  .object({
    events: z.array(eventSchema).min(1),
    organizations: z.array(organizationSchema),
    cities: z.array(placeSchema),
    series: z.array(z.object({ id: text, name: text })),
  })
  .superRefine((data, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    function unique(key: string, ids: string[]) {
      const seen = new Set<string>();
      ids.forEach((id, i) => {
        if (seen.has(id)) issue([key, i], "Duplicate identifier " + id);
        seen.add(id);
      });
      return seen;
    }
    const orgs = unique(
      "organizations",
      data.organizations.map((o) => o.id),
    );
    const cities = unique(
      "cities",
      data.cities.map((c) => c.key),
    );
    const series = unique(
      "series",
      data.series.map((s) => s.id),
    );
    unique(
      "events",
      data.events.map((e) => e.id),
    );
    const byId = new Map(data.events.map((e) => [e.id, e]));
    const editions = new Set<string>();
    data.organizations.forEach((o, i) => {
      if (o.featuredEventId) {
        const e = byId.get(o.featuredEventId);
        if (!e || (e.org !== o.id && e.co !== o.id))
          issue(
            ["organizations", i, "featuredEventId"],
            "Featured event must belong to this organization",
          );
      }
      if (
        o.kind === "national" ? !o.country || !cities.has(o.country) : !o.name
      )
        issue(
          ["organizations", i],
          "Missing national country or international name",
        );
    });
    data.events.forEach((e, i) => {
      const fail = (field: string, msg: string) =>
        issue(["events", i, field], e.id + " " + msg);
      if (e.end <= e.start) fail("end", "must end after it starts");
      if (!orgs.has(e.org) || (e.co && !orgs.has(e.co)))
        fail("org", "has an unknown organizer");
      if (!Object.hasOwn(e.texts, e.original))
        fail("original", "has no original text");
      if (
        (e.locationKind === "online") !== (e.format === 1) ||
        (!e.place && e.format !== 1) ||
        (e.place && !cities.has(e.place.key))
      )
        fail("place", "has an invalid location");
      // Only format dates once the time zone has passed validation.
      if (zones.has(e.zone)) {
        const start = dateKey(e.start, e.zone).slice(0, 10);
        const last = dateKey(e.end - 1, e.zone).slice(0, 10);
        if (e.edition && e.edition.year !== Number(start.slice(0, 4)))
          fail("edition", "must use the local start year");
        if (e.program && (e.program.from !== start || e.program.to !== last))
          fail("program", "dates disagree with the event");
        if (
          e.allDay &&
          (dateKey(e.start - 1, e.zone).startsWith(start) ||
            dateKey(e.end, e.zone).startsWith(last))
        )
          fail("allDay", "must cover complete local days");
      }
      if (e.edition) {
        const key = e.edition.series + "/" + e.edition.year;
        if (!series.has(e.edition.series) || editions.has(key))
          fail("edition", "has an unknown series or duplicate edition " + key);
        editions.add(key);
      }
      const chain = new Set([e.id]);
      let parent = e.parentId;
      while (parent) {
        if (chain.has(parent) || !byId.has(parent)) {
          fail("parentId", "has a cyclic or missing parent " + parent);
          break;
        }
        chain.add(parent);
        parent = byId.get(parent)?.parentId;
      }
    });
  });
export type CatalogSnapshot = z.infer<typeof catalogSchema>;
export type EventItem = CatalogSnapshot["events"][number];
export type Place = CatalogSnapshot["cities"][number];
export type ProgramDetails = z.infer<typeof programSchema>;
