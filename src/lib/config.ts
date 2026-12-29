// Every number and stop you might want to change lives in this file.
import type { AirportCode } from "./types";

export const TIME_ZONE = "America/New_York";

export const AIRPORT_BUFFER_MINUTES = { domestic: 120, international: 180 };
// After landing: getting off the plane, bags, and customs if international.
// These two are our guesses.
export const LANDING_BUFFER_MINUTES = { domestic: 45, international: 90 };

// Extra time for traffic (going) or a late flight (coming back).
export const DEFAULT_EXTRA_MINUTES = 30;
export const MAX_EXTRA_MINUTES = 240;

// "Risky" trips may cut into the airport or landing buffer by up to this much.
export const RISKY_LIMIT_MINUTES = { "to-airport": 60, "to-ithaca": 30 };

// driveMiles and driveMinutes are rough guesses from Ithaca, used only for the
// Uber/Lyft estimate.
export const AIRPORTS: Record<
  AirportCode,
  { name: string; driveMiles: number; driveMinutes: number }
> = {
  SYR: { name: "Syracuse", driveMiles: 60, driveMinutes: 80 },
  EWR: { name: "Newark", driveMiles: 215, driveMinutes: 250 },
  JFK: { name: "New York JFK", driveMiles: 240, driveMinutes: 300 },
  LGA: { name: "New York LaGuardia", driveMiles: 230, driveMinutes: 285 },
  ITH: { name: "Ithaca", driveMiles: 6, driveMinutes: 20 },
};

// Rough guess, not Uber's or Lyft's real pricing.
export const RIDESHARE_PRICE = { base: 5, perMileLow: 1.25, perMileHigh: 2.25 };

// ---------- FlixBus ----------
export const FLIX_FEED_URL = "https://gtfs.gis.flix.tech/gtfs_generic_us.zip";
export const FLIX_BOOKING_URL = "https://www.flixbus.com/bus/ithaca-ny";

// GTFS stop_id values for the stops in and around Cornell.
export const FLIX_ITHACA_STOP_IDS = [
  "9b6aadb6-3ecb-11ea-8017-02437075395e", // Ithaca (downtown)
  "436ef099-5d08-472d-bd6f-66fd8d2648ae", // Cornell University North Campus
  "01d46b9d-f918-458f-bebb-856e2815268c", // Cornell University West Campus
];

// GTFS stop_id -> our short name for the stop, used in TRANSFERS below.
export const FLIX_CITY_STOPS: Record<string, string> = {
  "96f408ea-c731-4fb3-a9d3-721f7cf31dd1": "newark-penn",
  "ddf85f3f-f4ac-45e7-b439-1c31ed733ce1": "midtown-31st",
  "9b850136-6cc5-4982-b6aa-5b7209f432c9": "syracuse-station",
};

// ---------- Getting between the bus stop and the airport ----------
// These times are ESTIMATES that include some waiting. Edit them freely.
// A stop with no entry for an airport is not offered for that airport.
export const TRANSFERS: Record<
  string,
  Partial<Record<AirportCode, { minutes: number; how: string }>>
> = {
  "newark-penn": {
    EWR: { minutes: 40, how: "NJ Transit train + AirTrain" },
  },
  "midtown-31st": {
    EWR: { minutes: 75, how: "NJ Transit (Penn Station) + AirTrain" },
    JFK: { minutes: 75, how: "LIRR (Penn Station) + AirTrain" },
    LGA: { minutes: 70, how: "Subway + Q70 bus" },
  },
  "port-authority": {
    EWR: { minutes: 80, how: "NJ Transit (Penn Station) + AirTrain" },
    JFK: { minutes: 80, how: "Subway + AirTrain" },
    LGA: { minutes: 65, how: "Subway + Q70 bus" },
  },
  "syracuse-station": {
    SYR: { minutes: 20, how: "Uber or taxi" },
  },
  // 0 minutes means the bus stops at the airport itself.
  "syr-airport": {
    SYR: { minutes: 0, how: "" },
  },
};

// Names for the real stops, used in the airport guide on the home page.
export const STOP_NAMES: Record<string, string> = {
  "newark-penn": "Newark Penn Station",
  "midtown-31st": "Midtown Manhattan",
  "syracuse-station": "Syracuse bus station",
};
