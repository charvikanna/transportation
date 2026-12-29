import { TIME_ZONE } from "./config";

// A JavaScript Date is one exact moment, stored in UTC. These helpers convert
// between that moment and the clock on the wall in a time zone.

export const MINUTE = 60_000; // milliseconds

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MINUTE);
}

// "2026-12-20" + 1 -> "2026-12-21"
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// How far the zone's clock is ahead of UTC at a moment, in milliseconds.
function zoneOffset(moment: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(moment);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const clockAsUtc = Date.UTC(
    get("year"), get("month") - 1, get("day"),
    get("hour"), get("minute"), get("second"),
  );
  return clockAsUtc - moment.getTime();
}

// Local wall-clock time -> exact moment. day: "2026-12-20", time: "18:30"
export function localToDate(day: string, time: string, timeZone = TIME_ZONE): Date {
  const asIfUtc = new Date(`${day}T${time}:00Z`).getTime();
  const guess = asIfUtc - zoneOffset(new Date(asIfUtc), timeZone);
  // Check again in case the first guess landed across a clock change.
  return new Date(asIfUtc - zoneOffset(new Date(guess), timeZone));
}

// Exact moment -> the local day, "2026-12-20"
export function localDay(date: Date, timeZone = TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit",
  });
}

export function formatDay(date: Date): string {
  return date.toLocaleDateString("en-US", {
    timeZone: TIME_ZONE, weekday: "short", month: "short", day: "numeric",
  });
}

// 95 -> "1h 35m"
export function formatDuration(minutes: number): string {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
