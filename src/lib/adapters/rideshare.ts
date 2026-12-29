// Uber/Lyft: a rough guess from distance. No live prices or driver availability.
import { AIRPORTS, RIDESHARE_PRICE } from "../config";
import { addMinutes } from "../time";
import type { StopTime, Trip, TripAdapter, TripQuery } from "../types";

export const rideshareAdapter: TripAdapter = {
  id: "rideshare",

  findTrips(query: TripQuery): Trip[] {
    const toAirport = query.direction === "to-airport";
    const { driveMiles, driveMinutes } = AIRPORTS[query.airport];
    // You choose when to leave, so plan around the ideal airport time.
    const ithacaTime = addMinutes(query.target, toAirport ? -driveMinutes : driveMinutes);

    const { base, perMileLow, perMileHigh } = RIDESHARE_PRICE;
    const toNearest5 = (dollars: number) => Math.round(dollars / 5) * 5;
    const low = toNearest5(base + driveMiles * perMileLow);
    const high = toNearest5(base + driveMiles * perMileHigh);

    const home: StopTime = { name: "Your place in Ithaca", time: ithacaTime, mapUrl: null };
    const airport: StopTime = {
      name: `${query.airport} airport`, time: query.target, mapUrl: null,
    };
    return [
      {
        id: `rideshare|${query.direction}`,
        direction: query.direction,
        source: "rideshare",
        provider: "Uber / Lyft",
        boardStops: [toAirport ? home : airport],
        alightStops: [toAirport ? airport : home],
        transfer: null,
        airportTime: query.target,
        ithacaTime,
        priceText: `About $${low}–$${high}`,
        bookingUrl: null,
        bookingNote:
          "Check the Uber or Lyft app for the real price. Long or late rides can be hard to get.",
        isSample: false,
        isEstimate: true,
        sourceName: `Our estimate from about ${driveMiles} miles`,
        lastChecked: null,
      },
    ];
  },
};
