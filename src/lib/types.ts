// The shared formats. Every data source converts its own data into a Trip,
// so the ranking code and the website never care where a trip came from.

export type Direction = "to-airport" | "to-ithaca";
export type AirportCode = "SYR" | "EWR" | "JFK" | "LGA" | "ITH";
export type SourceId = "flixbus" | "ourbus" | "rideshare";

export interface StopTime {
  name: string;
  time: Date;
  mapUrl: string | null;
}

export interface Trip {
  id: string;
  direction: Direction;
  source: SourceId;
  provider: string; // the name shown to the user, e.g. "FlixBus 2682"

  // Where you can get on and off. There can be several on the Ithaca side,
  // because some buses also stop at Cornell.
  boardStops: StopTime[];
  alightStops: StopTime[];

  // The extra leg between the bus stop and the airport. null means none.
  transfer: { minutes: number; how: string } | null;

  // To the airport: when you reach the airport, after the transfer.
  // To Ithaca: the latest you can leave the airport and still catch the bus.
  airportTime: Date;
  // To the airport: when you leave Ithaca. To Ithaca: when you arrive there.
  ithacaTime: Date;

  priceText: string | null; // null is displayed as "Price unavailable"
  bookingUrl: string | null;
  bookingNote: string | null;

  isSample: boolean;
  isEstimate: boolean;
  sourceName: string;
  lastChecked: Date | null;
}

export interface TripQuery {
  direction: Direction;
  airport: AirportCode;
  target: Date; // ideal time to reach (or leave) the airport
  earliestDeparture: Date;
  latestDeparture: Date;
}

// Like a Java interface: each data source implements this.
export interface TripAdapter {
  id: SourceId;
  findTrips(query: TripQuery): Trip[];
}
