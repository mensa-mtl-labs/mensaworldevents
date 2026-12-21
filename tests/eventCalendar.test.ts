import { test } from "node:test";
import assert from "node:assert/strict";
import { events } from "../src/catalog/catalog.ts";
import { eventCalendar } from "../src/services/eventCalendar.ts";

test("AMG calendar exports include all four local days, with an exclusive end", () => {
  const e = events.find((e) => e.id === "mwe-102")!;
  const links = eventCalendar(
    e,
    e.englishTitle,
    e.venue,
    "https://example.org/amg/",
  );
  assert.equal(
    new URL(links.google).searchParams.get("dates"),
    "20271007/20271011",
  );
  const outlook = new URL(links.outlook).searchParams;
  assert.equal(outlook.get("allday"), "true");
  assert.equal(outlook.get("enddt"), "2027-10-11");
  assert.match(
    links.ics,
    /DTSTART;VALUE=DATE:20271007\r\nDTEND;VALUE=DATE:20271011/,
  );
  assert.equal(e.program?.agenda?.length, 4);
  assert.deepEqual(
    e.program?.pricing?.rates.map((r) => r.amount),
    [799, 899, 499, 599],
  );
});
test("timed exports retain UTC instants, escape text and fold UTF-8 lines", () => {
  const e = events.find((e) => e.format === 1)!;
  const title = "活动".repeat(32) + ", x;\nEND:VEVENT";
  const { ics, outlook } = eventCalendar(
    e,
    title,
    "Online",
    "https://example.org/",
  );
  assert.equal(
    new URL(outlook).searchParams.get("startdt"),
    new Date(e.start).toISOString(),
  );
  assert.ok(
    ics.includes(
      "DTSTART:" + new Date(e.start).toISOString().replace(/[-:]|\.\d{3}/g, ""),
    ),
  );
  assert.ok(ics.replaceAll("\r\n ", "").includes("\\, x\\;\\nEND:VEVENT"));
  assert.ok(ics.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
});
