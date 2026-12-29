import type { Label, RankedTrip } from "@/lib/ranking";
import { formatDay, formatDuration, formatTime, localDay } from "@/lib/time";
import type { StopTime } from "@/lib/types";

export const labelStyles: Record<Label, string> = {
  Safe: "bg-green-100 text-green-900",
  Tight: "bg-amber-100 text-amber-900",
  Risky: "bg-red-100 text-red-900",
};

// One line of the itinerary inside "Trip details".
function Step({ time, children }: { time: Date; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-3">
      <span>
        <strong>{formatTime(time)}</strong>
        <span className="block text-sm text-slate-600">{formatDay(time)}</span>
      </span>
      <span>{children}</span>
    </li>
  );
}

function StopName({ stop }: { stop: StopTime }) {
  return (
    <>
      {stop.name}
      {stop.mapUrl && (
        <>
          {" "}
          <a href={stop.mapUrl} target="_blank" rel="noreferrer" className="text-lake underline">
            map
          </a>
        </>
      )}
    </>
  );
}

function Itinerary({ trip, airport }: { trip: RankedTrip; airport: string }) {
  const { transfer } = trip;
  const estimate = transfer && `about ${formatDuration(transfer.minutes)}, our estimate`;
  return (
    <ol className="space-y-4">
      {transfer && trip.direction === "to-ithaca" && (
        <Step time={trip.airportTime}>
          Leave {airport} by now. Take {transfer.how} ({estimate})
        </Step>
      )}
      {trip.boardStops.map((stop) => (
        <Step key={stop.name} time={stop.time}>
          {trip.boardStops.length > 1 ? "Board at" : "Leave from"} <StopName stop={stop} />
        </Step>
      ))}
      {trip.alightStops.map((stop) => (
        <Step key={stop.name} time={stop.time}>
          {trip.alightStops.length > 1 ? "Get off at" : "Arrive at"} <StopName stop={stop} />
        </Step>
      ))}
      {transfer && trip.direction === "to-airport" && (
        <Step time={trip.airportTime}>
          Reach {airport} by {transfer.how} ({estimate})
        </Step>
      )}
    </ol>
  );
}

export function TripCard({ trip, airport }: { trip: RankedTrip; airport: string }) {
  const leaving = trip.direction === "to-airport";
  const airportEnd = { time: trip.airportTime, place: airport };
  const ithacaEnd = { time: trip.ithacaTime, place: "Ithaca" };
  const [start, end] = leaving ? [ithacaEnd, airportEnd] : [airportEnd, ithacaEnd];

  return (
    <li className={`rounded-xl bg-white p-5 ${
      trip.isSample ? "border-2 border-dashed border-purple-500" : "border border-slate-300"
    }`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-auto font-bold">{trip.provider}</h3>
        {trip.isSample && (
          <span className="rounded bg-purple-800 px-2 py-1 text-sm font-bold text-white">
            SAMPLE: not a real trip
          </span>
        )}
        {trip.isEstimate ? (
          <span className="rounded bg-slate-200 px-2 py-1 text-sm font-bold">Estimate</span>
        ) : (
          <span className={`rounded px-2 py-1 text-sm font-bold ${labelStyles[trip.label]}`}>
            {trip.label}
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <End {...start} />
          <div className="text-center text-sm text-slate-600">
            {formatDuration(trip.travelMinutes)}
            <div className="my-1 h-0.5 bg-lake" />
            {trip.transfer ? "1 transfer" : "No transfer"}
          </div>
          <End {...end} nextDay={localDay(end.time) !== localDay(start.time)} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 md:w-44 md:flex-col md:items-stretch md:border-l md:border-slate-300 md:pl-5">
          <p className="font-semibold">{trip.priceText ?? "Price unavailable"}</p>
          {trip.bookingUrl && (
            <a href={trip.bookingUrl} target="_blank" rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-4 font-bold text-white hover:brightness-90">
              Check and book
            </a>
          )}
        </div>
      </div>

      {trip.bookingNote && <p className="mt-3 text-sm">{trip.bookingNote}</p>}
      <p className="mt-3">
        {leaving ? (
          <>You reach {airport} <strong>{formatDuration(trip.slackMinutes)}</strong> before takeoff.</>
        ) : (
          <>You have <strong>{formatDuration(trip.slackMinutes)}</strong> after landing before you must leave {airport}.</>
        )}
      </p>

      {/* <details> is built into HTML: it opens and closes without any code. */}
      <details className="mt-1">
        <summary className="inline-block min-h-11 cursor-pointer py-2.5 font-semibold text-lake underline">
          Trip details
        </summary>
        <div className="py-2"><Itinerary trip={trip} airport={airport} /></div>
      </details>

      <p className="border-t border-slate-200 pt-3 text-sm text-slate-600">
        Source: {trip.sourceName}. Last checked:{" "}
        {trip.lastChecked
          ? `${formatDay(trip.lastChecked)}, ${formatTime(trip.lastChecked)}`
          : "never (not live data)"}
      </p>
    </li>
  );
}

function End({ time, place, nextDay }: { time: Date; place: string; nextDay?: boolean }) {
  return (
    <p>
      <span className="block text-xl font-bold whitespace-nowrap sm:text-2xl">{formatTime(time)}</span>
      <span className="block text-sm text-slate-600">
        {place}, {formatDay(time).split(", ")[1]}
        {nextDay && <span className="block font-semibold text-brand">next day</span>}
      </span>
    </p>
  );
}
