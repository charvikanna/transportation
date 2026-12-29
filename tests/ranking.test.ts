import { describe, expect, it } from "vitest";
import { getDeadlines, getLabel, rankTrips } from "../src/lib/ranking";
import { formatTime, localToDate } from "../src/lib/time";
import type { Trip } from "../src/lib/types";

const at = (day: string, time: string) => localToDate(day, time);
const LONG_AGO = new Date("2020-01-01");

// A trip from Ithaca to the airport.
function makeTrip(id: string, leaveIthaca: Date, reachAirport: Date, extra: Partial<Trip> = {}): Trip {
  return {
    id, direction: "to-airport", source: "flixbus", provider: "Test Bus",
    boardStops: [{ name: "Ithaca", time: leaveIthaca, mapUrl: null }],
    alightStops: [{ name: "Airport", time: reachAirport, mapUrl: null }],
    transfer: null, airportTime: reachAirport, ithacaTime: leaveIthaca,
    priceText: null, bookingUrl: null, bookingNote: null,
    isSample: false, isEstimate: false, sourceName: "Test", lastChecked: null,
    ...extra,
  };
}

// A trip from the airport to Ithaca.
function makeReturn(id: string, leaveAirport: Date, reachIthaca: Date): Trip {
  return makeTrip(id, reachIthaca, leaveAirport, {
    direction: "to-ithaca",
    boardStops: [{ name: "Airport", time: leaveAirport, mapUrl: null }],
    alightStops: [{ name: "Ithaca", time: reachIthaca, mapUrl: null }],
  });
}
const ids = (trips: Trip[]) => trips.map((t) => t.id);

describe("deadlines", () => {
  it("subtracts 2h for domestic and 3h for international, then the traffic buffer", () => {
    const flight = at("2027-01-15", "18:00");
    const domestic = getDeadlines("to-airport", flight, "domestic", 30);
    expect(formatTime(domestic.limit)).toBe("4:00 PM");
    expect(formatTime(domestic.target)).toBe("3:30 PM");
    expect(formatTime(getDeadlines("to-airport", flight, "international", 45).target)).toBe("2:15 PM");
  });
});

describe("tight connections", () => {
  const deadlines = getDeadlines("to-airport", at("2027-01-15", "18:00"), "domestic", 30);

  it.each([
    ["15:30", "Safe"], ["15:31", "Tight"], ["16:00", "Tight"],
    ["16:01", "Risky"], ["17:00", "Risky"], ["17:01", null],
  ])("arriving at %s is %s", (time, label) => {
    expect(getLabel(at("2027-01-15", time), deadlines)).toBe(label);
  });

  it("ranks Safe, Tight, Risky, then latest departure, and hides too-late trips", () => {
    const day = "2027-01-15";
    const results = rankTrips([
      makeTrip("late", at(day, "14:00"), at(day, "17:30")),
      makeTrip("risky", at(day, "13:00"), at(day, "16:30")),
      makeTrip("safe-early", at(day, "07:00"), at(day, "12:00")),
      makeTrip("tight", at(day, "12:00"), at(day, "15:45")),
      makeTrip("safe-later", at(day, "10:00"), at(day, "15:00")),
    ], deadlines, LONG_AGO);
    expect(ids(results.main)).toEqual(["safe-later", "safe-early", "tight", "risky"]);
    expect(results.main[0].travelMinutes).toBe(300);
    expect(results.main[0].slackMinutes).toBe(180);
  });
});

describe("overnight trips", () => {
  it("handles a bus that leaves one day and arrives the next", () => {
    const deadlines = getDeadlines("to-airport", at("2027-01-16", "09:00"), "domestic", 30);
    const results = rankTrips(
      [makeTrip("overnight", at("2027-01-15", "21:30"), at("2027-01-16", "02:55"))],
      deadlines, LONG_AGO,
    );
    expect(results.main).toEqual([]);
    expect(ids(results.otherDay)).toEqual(["overnight"]);
    expect(results.otherDay[0].travelMinutes).toBe(325);
  });

  it("counts real elapsed time when the clocks change overnight", () => {
    // Clocks jump from 2 AM to 3 AM on March 14, 2027.
    const deadlines = getDeadlines("to-airport", at("2027-03-14", "12:00"), "domestic", 30);
    const results = rankTrips(
      [makeTrip("dst", at("2027-03-13", "23:00"), at("2027-03-14", "05:00"))],
      deadlines, LONG_AGO,
    );
    expect(results.otherDay[0].travelMinutes).toBe(300);
  });
});

describe("no available bus", () => {
  const deadlines = getDeadlines("to-airport", at("2027-01-15", "18:00"), "domestic", 30);

  it("returns nothing when there are no trips", () => {
    const results = rankTrips([], deadlines, LONG_AGO);
    expect(results.main).toEqual([]);
    expect(results.otherDay).toEqual([]);
  });

  it("never counts samples or estimates as a real option", () => {
    const depart = at("2027-01-15", "08:00");
    const arrive = at("2027-01-15", "12:00");
    const results = rankTrips([
      makeTrip("sample", depart, arrive, { isSample: true }),
      makeTrip("estimate", depart, arrive, { isEstimate: true }),
    ], deadlines, LONG_AGO);
    expect(results.main).toEqual([]);
    expect(ids(results.samples)).toEqual(["sample"]);
    expect(ids(results.estimates)).toEqual(["estimate"]);
  });

  it("hides buses that already left", () => {
    const trip = makeTrip("gone", at("2027-01-15", "08:00"), at("2027-01-15", "12:00"));
    expect(rankTrips([trip], deadlines, at("2027-01-15", "09:00")).main).toEqual([]);
  });
});

describe("early-morning flights", () => {
  it("only offers day-before buses for a 6 AM flight", () => {
    const deadlines = getDeadlines("to-airport", at("2027-01-15", "06:00"), "domestic", 30);
    const results = rankTrips([
      makeTrip("morning", at("2027-01-15", "07:20"), at("2027-01-15", "13:30")),
      makeTrip("evening-before", at("2027-01-14", "19:15"), at("2027-01-15", "00:50")),
    ], deadlines, LONG_AGO);
    expect(results.main).toEqual([]);
    expect(ids(results.otherDay)).toEqual(["evening-before"]);
    expect(results.otherDay[0].label).toBe("Safe");
  });

  it("treats the evening before as the travel day for a 12:30 AM flight", () => {
    const deadlines = getDeadlines("to-airport", at("2027-01-15", "00:30"), "domestic", 30);
    const results = rankTrips(
      [makeTrip("daytime", at("2027-01-14", "07:20"), at("2027-01-14", "13:30"))],
      deadlines, LONG_AGO,
    );
    expect(ids(results.main)).toEqual(["daytime"]);
  });
});

describe("airport to Ithaca", () => {
  const day = "2027-01-15";
  const deadlines = getDeadlines("to-ithaca", at(day, "14:00"), "domestic", 30);

  it("counts forward from landing", () => {
    expect(formatTime(deadlines.limit)).toBe("2:45 PM");
    expect(formatTime(deadlines.target)).toBe("3:15 PM");
    const international = getDeadlines("to-ithaca", at(day, "14:00"), "international", 30);
    expect(formatTime(international.target)).toBe("4:00 PM");
  });

  it.each([
    ["15:15", "Safe"], ["15:14", "Tight"], ["14:45", "Tight"],
    ["14:44", "Risky"], ["14:15", "Risky"], ["14:14", null],
  ])("having to leave the airport by %s is %s", (time, label) => {
    expect(getLabel(at(day, time), deadlines)).toBe(label);
  });

  it("puts the earliest arrival first and splits off the next day", () => {
    const results = rankTrips([
      makeReturn("missed", at(day, "13:00"), at(day, "18:00")),
      makeReturn("tight", at(day, "15:00"), at(day, "19:00")),
      makeReturn("later", at(day, "20:00"), at("2027-01-16", "01:00")),
      makeReturn("sooner", at(day, "16:00"), at(day, "21:00")),
      makeReturn("next-day", at("2027-01-16", "09:00"), at("2027-01-16", "14:15")),
    ], deadlines, LONG_AGO);
    expect(ids(results.main)).toEqual(["sooner", "later", "tight"]);
    expect(ids(results.otherDay)).toEqual(["next-day"]);
    expect(results.main[0].travelMinutes).toBe(300);
    expect(results.main[0].slackMinutes).toBe(120);
  });

  it("counts a bus just after midnight as the same night", () => {
    const results = rankTrips([
      makeReturn("midnight", at("2027-01-16", "00:40"), at("2027-01-16", "05:00")),
      makeReturn("morning", at("2027-01-16", "07:15"), at("2027-01-16", "11:35")),
    ], deadlines, LONG_AGO);
    expect(ids(results.main)).toEqual(["midnight"]);
    expect(ids(results.otherDay)).toEqual(["morning"]);
  });
});
