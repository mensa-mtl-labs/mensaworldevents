import { dateKey, type EventItem } from "../catalog/catalog.ts";

const compact = (iso: string) => iso.replace(/[-:]|\.\d{3}/g, "");
const escapeText = (s: string) =>
  s.replace(/([\\;,])/g, "\\$1").replace(/\r\n?|\n/g, "\\n");

// RFC 5545 limits content lines to 75 octets, including continuation spaces.
function fold(line: string) {
  const encoder = new TextEncoder();
  let result = "",
    bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      result += "\r\n ";
      bytes = 1;
    }
    result += char;
    bytes += size;
  }
  return result;
}

export function eventCalendar(
  e: EventItem,
  title: string,
  location: string,
  url: string,
) {
  const allDay = e.allDay;
  const stamp = (n: number) =>
    allDay ? dateKey(n, e.zone).slice(0, 10) : new Date(n).toISOString();
  const start = stamp(e.start),
    end = stamp(e.end);
  const type = allDay ? ";VALUE=DATE" : "";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mensa World Events//Portal//EN",
    "BEGIN:VEVENT",
    "UID:" + e.id + "@mensaworldevents",
    "DTSTAMP:" + compact(new Date(e.updated).toISOString()),
    "DTSTART" + type + ":" + compact(start),
    "DTEND" + type + ":" + compact(end),
    "SUMMARY:" + escapeText(title),
    "LOCATION:" + escapeText(location),
    "URL:" + url,
    ...(e.program?.status === "planned" ? ["STATUS:TENTATIVE"] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
  return {
    ics,
    google:
      "https://calendar.google.com/calendar/render?" +
      new URLSearchParams({
        action: "TEMPLATE",
        text: title,
        dates: compact(start) + "/" + compact(end),
        location,
        details: url,
      }),
    outlook:
      "https://outlook.live.com/calendar/0/deeplink/compose?" +
      new URLSearchParams({
        subject: title,
        startdt: start,
        enddt: end,
        allday: String(allDay),
        location,
        body: url,
      }),
  };
}
