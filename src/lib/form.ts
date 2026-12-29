// Reads and checks the search form's values, which arrive in the page's URL.
import {
  AIRPORTS, DEFAULT_EXTRA_MINUTES, MAX_EXTRA_MINUTES,
} from "./config";
import type { SearchInput, SourceFilter } from "./search";
import { localToDate } from "./time";
import type { AirportCode, Direction } from "./types";

export type UrlParams = Record<string, string | string[] | undefined>;

// What to show in the form, even when the values are missing or wrong.
export interface FormValues {
  direction: Direction;
  airport: string;
  date: string;
  time: string;
  type: string;
  buffer: string;
  source: SourceFilter;
}

export function readForm(params: UrlParams): FormValues {
  const get = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value : "";
  };
  const source = get("source");
  return {
    direction: get("direction") === "to-ithaca" ? "to-ithaca" : "to-airport",
    airport: get("airport"),
    date: get("date"),
    time: get("time"),
    type: get("type") || "domestic",
    buffer: get("buffer") || String(DEFAULT_EXTRA_MINUTES),
    source: source === "flixbus" || source === "ourbus" ? source : "all",
  };
}

// Never trust the URL: anyone can type anything into it.
export function checkForm(form: FormValues, now = new Date()): SearchInput | { error: string } {
  if (!Object.hasOwn(AIRPORTS, form.airport)) return { error: "Please choose an airport." };

  const parsedDay = new Date(`${form.date}T00:00:00Z`);
  const realDay =
    /^\d{4}-\d{2}-\d{2}$/.test(form.date) &&
    !Number.isNaN(parsedDay.getTime()) &&
    parsedDay.toISOString().startsWith(form.date);
  if (!realDay) return { error: "Please enter a valid flight date." };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time)) {
    return { error: "Please enter a valid flight time." };
  }
  if (form.type !== "domestic" && form.type !== "international") {
    return { error: "Please choose domestic or international." };
  }
  const buffer = Number(form.buffer);
  if (!Number.isInteger(buffer) || buffer < 0 || buffer > MAX_EXTRA_MINUTES) {
    return { error: `Extra time must be 0 to ${MAX_EXTRA_MINUTES} minutes.` };
  }
  if (localToDate(form.date, form.time) <= now) {
    return { error: "That flight time has already passed." };
  }
  return {
    direction: form.direction,
    airport: form.airport as AirportCode,
    date: form.date,
    time: form.time,
    flightType: form.type,
    extraMinutes: buffer,
    filter: form.source,
  };
}
