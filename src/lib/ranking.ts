// The heart of the app: works out the deadlines and ranks trips.
// Pure functions: no database, no website. That makes them easy to test.
//
// Going to the airport, we count BACKWARD from takeoff.
// Coming to Ithaca, we count FORWARD from landing.
import {
  AIRPORT_BUFFER_MINUTES, LANDING_BUFFER_MINUTES, RISKY_LIMIT_MINUTES,
} from "./config";
import { MINUTE, addDays, addMinutes, localDay, localToDate } from "./time";
import type { Direction, Trip } from "./types";

export type Label = "Safe" | "Tight" | "Risky";

export interface Deadlines {
  direction: Direction;
  flightTime: Date; // takeoff (to airport) or landing (to Ithaca)
  limit: Date; // flight time with the airport or landing buffer applied
  target: Date; // limit with your extra time applied too
}

export interface RankedTrip extends Trip {
  label: Label;
  travelMinutes: number; // between Ithaca and the airport
  slackMinutes: number; // between the flight and your time at the airport
}

export interface Results {
  main: RankedTrip[]; // the day of the flight
  otherDay: RankedTrip[]; // the day before (to airport) or after (to Ithaca)
  estimates: RankedTrip[];
  samples: RankedTrip[];
}

export function getDeadlines(
  direction: Direction,
  flightTime: Date,
  flightType: "domestic" | "international",
  extraMinutes: number,
): Deadlines {
  if (direction === "to-airport") {
    const limit = addMinutes(flightTime, -AIRPORT_BUFFER_MINUTES[flightType]);
    return { direction, flightTime, limit, target: addMinutes(limit, -extraMinutes) };
  }
  const limit = addMinutes(flightTime, LANDING_BUFFER_MINUTES[flightType]);
  return { direction, flightTime, limit, target: addMinutes(limit, extraMinutes) };
}

// Returns null when the trip does not work with this flight.
export function getLabel(airportTime: Date, deadlines: Deadlines): Label | null {
  const { direction, limit, target } = deadlines;
  // Minutes to spare. Negative means it misses. Going to the airport, earlier
  // is better. Coming back, later is better, so the subtraction flips.
  const spare = (deadline: Date) => {
    const minutes = (deadline.getTime() - airportTime.getTime()) / MINUTE;
    return direction === "to-airport" ? minutes : -minutes;
  };
  if (spare(target) >= 0) return "Safe";
  if (spare(limit) >= 0) return "Tight";
  if (spare(limit) >= -RISKY_LIMIT_MINUTES[direction]) return "Risky";
  return null;
}

const LABEL_ORDER: Record<Label, number> = { Safe: 0, Tight: 1, Risky: 2 };

// Safest label first. Within a label: leave Ithaca as late as possible, or
// get back to Ithaca as early as possible. Either way, less waiting.
function compareTrips(a: RankedTrip, b: RankedTrip): number {
  const byLabel = LABEL_ORDER[a.label] - LABEL_ORDER[b.label];
  if (byLabel !== 0) return byLabel;
  const earliestFirst = a.ithacaTime.getTime() - b.ithacaTime.getTime();
  return a.direction === "to-ithaca" ? earliestFirst : -earliestFirst;
}

// The day you travel. For a 12:30 AM takeoff, that is the evening before the
// date on the ticket.
export function getTravelDay(deadlines: Deadlines): string {
  return localDay(
    deadlines.direction === "to-airport" ? deadlines.target : deadlines.flightTime,
  );
}

export function rankTrips(trips: Trip[], deadlines: Deadlines, now: Date): Results {
  const ranked: RankedTrip[] = [];
  for (const trip of trips) {
    const label = getLabel(trip.airportTime, deadlines);
    if (label === null || departTime(trip) < now) continue;
    const minutesApart = (a: Date, b: Date) => Math.abs(a.getTime() - b.getTime()) / MINUTE;
    ranked.push({
      ...trip,
      label,
      travelMinutes: minutesApart(trip.airportTime, trip.ithacaTime),
      slackMinutes: minutesApart(trip.airportTime, deadlines.flightTime),
    });
  }
  ranked.sort(compareTrips);

  const travelDay = getTravelDay(deadlines);
  // Coming back, a bus shortly after midnight still belongs to the same night.
  const lateNightEnds = localToDate(addDays(travelDay, 1), "04:00");
  const isMain = (trip: Trip) =>
    deadlines.direction === "to-airport"
      ? localDay(departTime(trip)) >= travelDay
      : departTime(trip) < lateNightEnds;
  // Samples and estimates stay separate so they never count as a real option.
  const real = ranked.filter((t) => !t.isSample && !t.isEstimate);

  return {
    main: real.filter(isMain),
    otherDay: real.filter((t) => !isMain(t)),
    estimates: ranked.filter((t) => t.isEstimate),
    samples: ranked.filter((t) => t.isSample),
  };
}

// When the vehicle leaves the last place you can get on.
function departTime(trip: Trip): Date {
  return trip.boardStops[trip.boardStops.length - 1].time;
}
