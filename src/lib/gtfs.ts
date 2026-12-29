// Turns raw GTFS files into a flat list of real departures.
//
// GTFS is the standard format for bus schedules: a zip of CSV files.
//   trips.txt          one row per bus run, pointing at a service_id
//   stop_times.txt     the stops and times for each trip
//   calendar.txt       which weekdays each service_id runs
//   calendar_dates.txt exceptions: 1 = added date, 2 = removed date
import { parse } from "csv-parse/sync";
import { FLIX_CITY_STOPS, FLIX_ITHACA_STOP_IDS } from "./config";
import { addDays, addMinutes, localToDate } from "./time";
import type { Direction } from "./types";

type Row = Record<string, string>;

export interface StoredStop {
  name: string;
  time: string; // ISO date string
  lat: string;
  lon: string;
}

export interface Departure {
  id: string;
  direction: Direction;
  provider: string;
  cityKey: string; // the stop near the airport, e.g. "newark-penn"
  boardStops: StoredStop[];
  alightStops: StoredStop[];
  departTime: string; // leaves the last place you can board
  arriveTime: string; // reaches the first place you can get off
}

const WEEKDAYS = [
  "sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
];

function readCsv(text: string): Row[] {
  return parse(text, { columns: true, bom: true, skip_empty_lines: true });
}

// GTFS times can pass 24:00. "25:30:00" means 1:30 AM on the next day.
export function gtfsTimeToMinutes(time: string): number {
  const [h, m, s] = time.trim().split(":").map(Number);
  return h * 60 + m + s / 60;
}

// GTFS counts time from "noon minus 12 hours", which stays correct on the two
// days a year when the clocks change.
export function gtfsTimeToDate(day: string, time: string, timeZone: string): Date {
  const noon = localToDate(day, "12:00", timeZone);
  return addMinutes(noon, gtfsTimeToMinutes(time) - 12 * 60);
}

// "20261220" -> "2026-12-20"
export function gtfsDay(date: string): string {
  return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
}

// All the days a service runs, after applying the exceptions.
export function serviceDays(calendar: Row | undefined, exceptions: Row[]): string[] {
  const days = new Set<string>();
  if (calendar) {
    const end = gtfsDay(calendar.end_date);
    for (let day = gtfsDay(calendar.start_date); day <= end; day = addDays(day, 1)) {
      const weekday = WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()];
      if (calendar[weekday] === "1") days.add(day);
    }
  }
  for (const row of exceptions) {
    if (row.exception_type === "1") days.add(gtfsDay(row.date));
    if (row.exception_type === "2") days.delete(gtfsDay(row.date));
  }
  return [...days].sort();
}

function groupBy(rows: Row[], column: string): Map<string, Row[]> {
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const group = groups.get(row[column]);
    if (group) group.push(row);
    else groups.set(row[column], [row]);
  }
  return groups;
}

// `files` maps a file name to its text, e.g. files["trips.txt"].
export function buildDepartures(files: Record<string, string>): Departure[] {
  const read = (name: string) => readCsv(files[name] ?? "");
  const stops = new Map(read("stops.txt").map((r) => [r.stop_id, r]));
  const routes = new Map(read("routes.txt").map((r) => [r.route_id, r]));
  const calendars = new Map(read("calendar.txt").map((r) => [r.service_id, r]));
  const exceptions = groupBy(read("calendar_dates.txt"), "service_id");
  const stopTimes = groupBy(read("stop_times.txt"), "trip_id");
  // Times are in the agency's zone, NOT the stop's. Flix uses UTC.
  const timeZone = read("agency.txt")[0].agency_timezone;

  const departures: Departure[] = [];

  for (const trip of read("trips.txt")) {
    const visits = (stopTimes.get(trip.trip_id) ?? []).sort(
      (a, b) => Number(a.stop_sequence) - Number(b.stop_sequence),
    );
    const ithaca = visits.filter((v) => FLIX_ITHACA_STOP_IDS.includes(v.stop_id));
    const cities = visits.filter((v) => v.stop_id in FLIX_CITY_STOPS);
    if (ithaca.length === 0 || cities.length === 0) continue;

    const days = serviceDays(
      calendars.get(trip.service_id),
      exceptions.get(trip.service_id) ?? [],
    );

    for (const city of cities) {
      const isAfter = (a: Row, b: Row) => Number(a.stop_sequence) > Number(b.stop_sequence);
      const direction: Direction = isAfter(city, ithaca[0]) ? "to-airport" : "to-ithaca";
      // pickup_type / drop_off_type "1" means "not allowed at this stop".
      const canBoard = (v: Row) => v.pickup_type !== "1";
      const canAlight = (v: Row) => v.drop_off_type !== "1";

      const board =
        direction === "to-airport"
          ? ithaca.filter((v) => canBoard(v) && isAfter(city, v))
          : [city].filter(canBoard);
      const alight =
        direction === "to-airport"
          ? [city].filter(canAlight)
          : ithaca.filter((v) => canAlight(v) && isAfter(v, city));
      if (board.length === 0 || alight.length === 0) continue;

      for (const day of days) {
        const toStop = (visit: Row, time: string): StoredStop => {
          const stop = stops.get(visit.stop_id)!;
          return {
            name: stop.stop_name,
            time: gtfsTimeToDate(day, time, timeZone).toISOString(),
            lat: stop.stop_lat,
            lon: stop.stop_lon,
          };
        };
        const boardStops = board.map((v) => toStop(v, v.departure_time));
        const alightStops = alight.map((v) => toStop(v, v.arrival_time));
        departures.push({
          id: `${trip.trip_id}|${day}|${city.stop_id}`,
          direction,
          provider: routes.get(trip.route_id)?.route_short_name || "FlixBus",
          cityKey: FLIX_CITY_STOPS[city.stop_id],
          boardStops,
          alightStops,
          departTime: boardStops[boardStops.length - 1].time,
          arriveTime: alightStops[0].time,
        });
      }
    }
  }
  return departures;
}
