// SAMPLE DATA ONLY. These trips are made up. They are not OurBus's schedule.
//
// OurBus has no public feed and its terms (section 5.6) forbid scraping. If
// OurBus gives permission or a schedule file, replace SAMPLE_TRIPS with the
// real data and set isSample to false. Nothing else in the app has to change.
import { TRANSFERS } from "../config";
import { addDays, addMinutes, localDay, localToDate } from "../time";
import type { StopTime, Trip, TripAdapter, TripQuery } from "../types";

const SAMPLE_TRIPS = {
  "to-airport": [
    { departs: "08:00", minutes: 90, city: "Syracuse Airport", cityKey: "syr-airport" },
    { departs: "14:00", minutes: 90, city: "Syracuse Airport", cityKey: "syr-airport" },
    { departs: "08:30", minutes: 285, city: "Port Authority", cityKey: "port-authority" },
    { departs: "15:30", minutes: 285, city: "Port Authority", cityKey: "port-authority" },
  ],
  "to-ithaca": [
    { departs: "11:00", minutes: 90, city: "Syracuse Airport", cityKey: "syr-airport" },
    { departs: "18:00", minutes: 90, city: "Syracuse Airport", cityKey: "syr-airport" },
    { departs: "10:00", minutes: 285, city: "Port Authority", cityKey: "port-authority" },
    { departs: "17:00", minutes: 285, city: "Port Authority", cityKey: "port-authority" },
  ],
};

export const ourbusAdapter: TripAdapter = {
  id: "ourbus",

  findTrips(query: TripQuery): Trip[] {
    const toAirport = query.direction === "to-airport";
    const trips: Trip[] = [];
    const lastDay = localDay(query.latestDeparture);

    for (let day = localDay(query.earliestDeparture); day <= lastDay; day = addDays(day, 1)) {
      for (const sample of SAMPLE_TRIPS[query.direction]) {
        const transfer = TRANSFERS[sample.cityKey]?.[query.airport];
        if (!transfer) continue;

        const departTime = localToDate(day, sample.departs);
        if (departTime < query.earliestDeparture || departTime > query.latestDeparture) continue;
        const arriveTime = addMinutes(departTime, sample.minutes);

        const ithaca: StopTime = {
          name: "Ithaca (made-up stop)",
          time: toAirport ? departTime : arriveTime,
          mapUrl: null,
        };
        const city: StopTime = {
          name: sample.city,
          time: toAirport ? arriveTime : departTime,
          mapUrl: null,
        };
        trips.push({
          id: `ourbus|${query.direction}|${day}|${sample.departs}|${sample.cityKey}`,
          direction: query.direction,
          source: "ourbus",
          provider: "OurBus",
          boardStops: [toAirport ? ithaca : city],
          alightStops: [toAirport ? city : ithaca],
          transfer: transfer.minutes > 0 ? transfer : null,
          airportTime: addMinutes(city.time, toAirport ? transfer.minutes : -transfer.minutes),
          ithacaTime: ithaca.time,
          priceText: null,
          bookingUrl: null,
          bookingNote: "Not a real trip. Search for OurBus to see real times and book.",
          isSample: true,
          isEstimate: false,
          sourceName: "Made-up sample data",
          lastChecked: null,
        });
      }
    }
    return trips;
  },
};
