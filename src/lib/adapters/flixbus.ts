// Real schedules, read from the database that `npm run refresh` fills.
import { FLIX_BOOKING_URL, TRANSFERS } from "../config";
import { findDepartures, getFeedInfo } from "../db";
import type { StoredStop } from "../gtfs";
import { addMinutes } from "../time";
import type { StopTime, Trip, TripAdapter, TripQuery } from "../types";

function toStopTime(stop: StoredStop): StopTime {
  return {
    name: stop.name,
    time: new Date(stop.time),
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${stop.lat},${stop.lon}`,
  };
}

export const flixbusAdapter: TripAdapter = {
  id: "flixbus",

  findTrips(query: TripQuery): Trip[] {
    const toAirport = query.direction === "to-airport";
    const lastChecked = getFeedInfo()?.lastChecked ?? null;
    // One bus can stop in both Newark and Manhattan. Keep only the better stop
    // for this airport, so the same bus is not listed twice.
    const bestByBus = new Map<string, Trip>();

    for (const d of findDepartures(
      query.direction, query.earliestDeparture, query.latestDeparture,
    )) {
      const transfer = TRANSFERS[d.cityKey]?.[query.airport];
      if (!transfer) continue;

      const departTime = new Date(d.departTime);
      const arriveTime = new Date(d.arriveTime);
      const trip: Trip = {
        id: `flixbus|${d.id}`,
        direction: query.direction,
        source: "flixbus",
        provider: d.provider,
        boardStops: d.boardStops.map(toStopTime),
        alightStops: d.alightStops.map(toStopTime),
        transfer: transfer.minutes > 0 ? transfer : null,
        airportTime: toAirport
          ? addMinutes(arriveTime, transfer.minutes)
          : addMinutes(departTime, -transfer.minutes),
        ithacaTime: toAirport ? departTime : arriveTime,
        priceText: null, // the feed has no prices
        bookingUrl: FLIX_BOOKING_URL,
        bookingNote: null,
        isSample: false,
        isEstimate: false,
        sourceName: "Flix GTFS feed",
        lastChecked,
      };

      // The same bus always has the same time on the Ithaca side.
      const bus = `${d.provider}|${trip.ithacaTime.toISOString()}`;
      const best = bestByBus.get(bus);
      const isBetter =
        !best ||
        (toAirport
          ? trip.airportTime < best.airportTime // reaches the airport sooner
          : trip.airportTime > best.airportTime); // more time to catch it
      if (isBetter) bestByBus.set(bus, trip);
    }
    return [...bestByBus.values()];
  },
};
