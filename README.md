# Ithaca to Airport

Helps Cornell students get between Ithaca and a flight at SYR, EWR, JFK, LGA or ITH.

- **Ithaca to airport:** counts back from takeoff to show when to leave.
- **Airport to Ithaca:** counts forward from landing to show which bus you can catch.

## Run it

You need [Node.js](https://nodejs.org) 24 or newer.

```bash
npm install        # once: download the libraries
npm run refresh    # download the latest bus schedule
npm run dev        # start the site at http://localhost:3000
```

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks the types, like `javac` without running anything |
| `npm run lint` | Looks for common mistakes |
| `npm run build` | Checks that the finished site builds |

## Refresh the bus data

Run `npm run refresh`. Do it about once a week and before you travel. It replaces
everything in `data/bus.db`. If the download fails, the old data stays.

If it says "No Ithaca trips found", Flix probably changed its stop IDs. Update
them in `src/lib/config.ts`.

## How it works

```
form (URL) -> search.ts -> adapters -> ranking.ts -> results page
```

| File | Job |
|---|---|
| `src/lib/config.ts` | Buffers, stops, transfer times, price guesses. **Start here to change numbers.** |
| `src/lib/types.ts` | The shared `Trip` format |
| `src/lib/adapters/` | One file per source; each returns `Trip` objects |
| `src/lib/ranking.ts` | Safe/Tight/Risky labels and sorting |
| `src/lib/gtfs.ts` | Turns the Flix schedule files into departures |
| `src/lib/db.ts` | Reads and writes SQLite |
| `scripts/refresh.ts` | The refresh command |
| `src/lib/messages.ts` | "No bus that day" and similar messages |
| `src/app/` | The pages. Each folder is a URL: `src/app/results/page.tsx` is `/results` |
| `src/components/` | Pieces the pages share: header, footer, form, trip card |

| Label | To the airport | To Ithaca |
|---|---|---|
| Safe | Arrives with check-in and extra time intact | Leaves after landing time plus extra time |
| Tight | Uses some of the extra time | Uses some of the extra time |
| Risky | Up to 60 min into check-in time | Up to 30 min into the time to get off the plane |

Trips outside those limits are hidden. Within a label, trips that leave Ithaca
latest (going) or reach Ithaca earliest (coming back) are first.

### Key decisions

- **Schedules are expanded into real dates during refresh.** Searching is then a
  simple database lookup, and the GTFS calendar rules live in one place.
- **Times are stored in UTC and shown in New York time.** Flix publishes its
  times in UTC, so reading them as local time would be 4 or 5 hours wrong.
- **Pages run on the server** and the form puts its answers in the URL, so there is
  no separate API. Only the form runs code in the browser, to switch direction.
- **`Trip.airportTime` means "reach the airport" going and "leave the airport"
  coming back.** That lets one ranking function handle both directions.
- **Samples and estimates never count as a working bus.**

## Add a new bus company

1. Get permission or a public feed. Check the company's terms first.
2. In `src/lib/types.ts`, add an ID to `SourceId`, such as `"newbus"`.
3. Create `src/lib/adapters/newbus.ts` that implements `TripAdapter`. Copy
   `ourbus.ts` as a starting point. Set `isSample: false` only for real data.
4. Add it to the list in `src/lib/adapters/index.ts`.
5. If it uses a new stop, add the transfer times to `TRANSFERS` in `config.ts`.
6. To give it a filter button, add its ID to `SourceFilter` in `search.ts`, to
   `readForm` in `form.ts`, and to `FILTERS` in `src/app/results/page.tsx`.

## Known limits

- **OurBus trips are made up.** OurBus has no public feed, and its
  [terms](https://www.ourbus.com/termsandconditions) (section 5.6) forbid
  scraping. Real data needs their permission.
- The Flix feed has no prices, and it does not show delays or sold-out buses.
- Transfer times, drive times, time to get off the plane and Uber/Lyft prices are
  rough guesses.
- Transfer times do not change at night, when trains and buses run less often.

## Data credit

Contains information from the Flix GTFS feed (`gtfs.gis.flix.tech`), listed by
[Transitland](https://www.transit.land/feeds/f-9-flixbus) under the
[Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
Not affiliated with Cornell University or any bus company.
