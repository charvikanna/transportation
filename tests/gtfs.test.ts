import { describe, expect, it } from "vitest";
import { FLIX_ITHACA_STOP_IDS } from "../src/lib/config";
import { buildDepartures, gtfsTimeToDate, serviceDays } from "../src/lib/gtfs";
import { formatTime, localDay } from "../src/lib/time";

const calendar = {
  monday: "1", tuesday: "0", wednesday: "0", thursday: "0", friday: "1",
  saturday: "0", sunday: "0", start_date: "20270104", end_date: "20270115",
};

describe("service days", () => {
  it("uses calendar.txt weekdays, then adds and removes exceptions", () => {
    expect(serviceDays(calendar, [
      { date: "20270108", exception_type: "2" },
      { date: "20270106", exception_type: "1" },
    ])).toEqual(["2027-01-04", "2027-01-06", "2027-01-11", "2027-01-15"]);
  });

  it("works when a service exists only in calendar_dates.txt", () => {
    expect(serviceDays(undefined, [{ date: "20270109", exception_type: "1" }]))
      .toEqual(["2027-01-09"]);
  });
});

describe("GTFS times", () => {
  it("converts UTC feed times to New York, in winter and summer", () => {
    expect(formatTime(gtfsTimeToDate("2027-01-15", "12:20:00", "UTC"))).toBe("7:20 AM");
    expect(formatTime(gtfsTimeToDate("2027-04-15", "11:20:00", "UTC"))).toBe("7:20 AM");
  });

  it("handles times past 24:00", () => {
    const date = gtfsTimeToDate("2027-01-15", "25:30:00", "America/New_York");
    expect(localDay(date)).toBe("2027-01-16");
    expect(formatTime(date)).toBe("1:30 AM");
  });

  it("puts a just-after-midnight UTC trip on the previous New York day", () => {
    const date = gtfsTimeToDate("2027-01-15", "00:15:00", "UTC");
    expect(localDay(date)).toBe("2027-01-14");
    expect(formatTime(date)).toBe("7:15 PM");
  });

  it("stays correct on the day the clocks change", () => {
    const date = gtfsTimeToDate("2027-03-14", "15:00:00", "America/New_York");
    expect(formatTime(date)).toBe("3:00 PM");
  });
});

describe("buildDepartures", () => {
  const ITHACA = FLIX_ITHACA_STOP_IDS[0];
  const NEWARK = "96f408ea-c731-4fb3-a9d3-721f7cf31dd1";
  const files = {
    "agency.txt": "agency_id,agency_timezone\nF,UTC",
    "stops.txt": `stop_id,stop_name,stop_lat,stop_lon\n${ITHACA},Ithaca,1,2\n${NEWARK},Newark (NJ),3,4`,
    "routes.txt": "route_id,route_short_name\nR,FlixBus 1",
    "calendar.txt":
      "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nS,1,1,1,1,1,1,1,20270115,20270115",
    "calendar_dates.txt": "service_id,date,exception_type",
    "trips.txt": "route_id,trip_id,service_id\nR,out,S\nR,back,S",
    "stop_times.txt": [
      "trip_id,stop_id,arrival_time,departure_time,stop_sequence,pickup_type,drop_off_type",
      `out,${NEWARK},24:40:00,24:40:00,2,0,0`,
      `out,${ITHACA},19:55:00,20:00:00,1,0,0`,
      `back,${NEWARK},08:00:00,08:00:00,1,0,0`,
      `back,${ITHACA},12:00:00,12:00:00,2,0,0`,
    ].join("\n"),
  };

  it("works out each trip's direction from the stop order", () => {
    const departures = buildDepartures(files);
    expect(departures).toHaveLength(2);
    expect(departures[1]).toMatchObject({
      direction: "to-ithaca",
      cityKey: "newark-penn",
      departTime: "2027-01-15T08:00:00.000Z",
      arriveTime: "2027-01-15T12:00:00.000Z",
    });
    expect(departures[0]).toMatchObject({
      direction: "to-airport",
      provider: "FlixBus 1",
      cityKey: "newark-penn",
      departTime: "2027-01-15T20:00:00.000Z",
      arriveTime: "2027-01-16T00:40:00.000Z",
    });
  });
});
