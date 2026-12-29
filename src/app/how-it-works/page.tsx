import type { Metadata } from "next";
import { labelStyles } from "@/components/TripCard";
import {
  AIRPORT_BUFFER_MINUTES as AIRPORT, DEFAULT_EXTRA_MINUTES,
  LANDING_BUFFER_MINUTES as LANDING, RISKY_LIMIT_MINUTES as RISKY,
} from "@/lib/config";
import { formatDuration } from "@/lib/time";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorks() {
  const rows = [
    {
      name: "Safe" as const,
      going: "You arrive with check-in time and your extra time intact.",
      back: "The bus leaves after your landing time and your extra time.",
    },
    {
      name: "Tight" as const,
      going: "You arrive before check-in time runs short, but use some extra time.",
      back: "You can make it, but a late flight could cost you the bus.",
    },
    {
      name: "Risky" as const,
      going: `You lose up to ${formatDuration(RISKY["to-airport"])} of check-in time.`,
      back: `You must get out up to ${formatDuration(RISKY["to-ithaca"])} faster than we expect.`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-bold">How it works</h1>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold">Going to the airport</h2>
          <p className="mt-2">
            We count back from takeoff: {formatDuration(AIRPORT.domestic)} for a domestic flight or{" "}
            {formatDuration(AIRPORT.international)} for an international one, then your extra time
            for traffic ({DEFAULT_EXTRA_MINUTES} minutes unless you change it). Buses that leave
            Ithaca latest come first, so you wait less.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold">Coming back to Ithaca</h2>
          <p className="mt-2">
            We count forward from landing: {formatDuration(LANDING.domestic)} for a domestic flight
            or {formatDuration(LANDING.international)} for an international one with customs, then
            your extra time for delays. Buses that reach Ithaca earliest come first.
          </p>
        </section>
      </div>

      <h2 className="mt-12 text-2xl font-bold">What the labels mean</h2>
      <ul className="mt-4 divide-y divide-slate-300 border-y border-slate-300">
        {rows.map((row) => (
          <li key={row.name} className="grid gap-x-8 gap-y-2 py-5 md:grid-cols-[6rem_1fr_1fr]">
            <span>
              <span className={`rounded px-2 py-1 font-bold ${labelStyles[row.name]}`}>{row.name}</span>
            </span>
            <p><strong>Going:</strong> {row.going}</p>
            <p><strong>Coming back:</strong> {row.back}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4">Trips that miss even the Risky limit are hidden.</p>
    </div>
  );
}
