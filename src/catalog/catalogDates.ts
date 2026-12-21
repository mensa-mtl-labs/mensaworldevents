export const day = 86400000;
const dates = new Map<string, Intl.DateTimeFormat>();
export function dateKey(ms: number, zone: string) {
  if (!dates.has(zone))
    dates.set(
      zone,
      new Intl.DateTimeFormat("sv-SE", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        hourCycle: "h23",
      }),
    );
  return dates.get(zone)!.format(ms);
}
