// Connects everything: form input -> adapters -> ranking.
import { adapters } from "./adapters";
import {
  type Deadlines, type Results, getDeadlines, getTravelDay, rankTrips,
} from "./ranking";
import { addDays, localToDate } from "./time";
import type { AirportCode, Direction } from "./types";

export type SourceFilter = "all" | "flixbus" | "ourbus";

export interface SearchInput {
  direction: Direction;
  airport: AirportCode;
  date: string; // "2026-12-28"
  time: string; // "18:30", New York time
  flightType: "domestic" | "international";
  extraMinutes: number;
  filter: SourceFilter;
}

export function search(
  input: SearchInput,
  now = new Date(),
): { deadlines: Deadlines; results: Results } {
  const flightTime = localToDate(input.date, input.time);
  const deadlines = getDeadlines(
    input.direction, flightTime, input.flightType, input.extraMinutes,
  );
  const travelDay = getTravelDay(deadlines);

  // Going: from the start of the day before, until takeoff.
  // Coming back: from landing until the end of the next day.
  const [earliestDeparture, latestDeparture] =
    input.direction === "to-airport"
      ? [localToDate(addDays(travelDay, -1), "00:00"), flightTime]
      : [flightTime, localToDate(addDays(travelDay, 1), "23:59")];

  const trips = adapters
    .filter((a) => input.filter === "all" || a.id === input.filter)
    .flatMap((a) =>
      a.findTrips({
        direction: input.direction,
        airport: input.airport,
        target: deadlines.target,
        earliestDeparture,
        latestDeparture,
      }),
    );

  return { deadlines, results: rankTrips(trips, deadlines, now) };
}
