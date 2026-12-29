// Run with: npm run refresh
// Downloads the Flix schedule, keeps useful trips to and from Ithaca, saves them to SQLite.
import { strFromU8, unzipSync } from "fflate";
import { parse } from "csv-parse/sync";
import { FLIX_FEED_URL } from "../src/lib/config";
import { saveDepartures } from "../src/lib/db";
import { buildDepartures, gtfsDay } from "../src/lib/gtfs";

const NEEDED = [
  "agency.txt", "calendar.txt", "calendar_dates.txt", "feed_info.txt",
  "routes.txt", "stop_times.txt", "stops.txt", "trips.txt",
];

async function main() {
  console.log(`Downloading ${FLIX_FEED_URL}`);
  const response = await fetch(FLIX_FEED_URL);
  if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`);
  const zip = new Uint8Array(await response.arrayBuffer());

  const unzipped = unzipSync(zip, { filter: (file) => NEEDED.includes(file.name) });
  const files: Record<string, string> = {};
  for (const name of NEEDED) {
    if (!unzipped[name]) throw new Error(`${name} is missing from the feed`);
    files[name] = strFromU8(unzipped[name]);
  }

  const departures = buildDepartures(files);
  if (departures.length === 0) {
    throw new Error("No Ithaca trips found. Did the stop IDs in config.ts change?");
  }

  const [feed] = parse(files["feed_info.txt"], { columns: true, bom: true }) as
    Record<string, string>[];
  saveDepartures(departures, {
    lastChecked: new Date(),
    firstDay: gtfsDay(feed.feed_start_date),
    lastDay: gtfsDay(feed.feed_end_date),
  });
  console.log(`Saved ${departures.length} Ithaca departures (both directions).`);
  console.log(`Schedule covers ${gtfsDay(feed.feed_start_date)} to ${gtfsDay(feed.feed_end_date)}.`);
}

main().catch((error) => {
  console.error("Refresh failed. Your old data was not changed.");
  console.error(error);
  process.exit(1);
});
