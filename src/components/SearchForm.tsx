"use client"; // runs in the browser, because labels change when you switch direction

import { useState } from "react";
import {
  AIRPORTS, AIRPORT_BUFFER_MINUTES, LANDING_BUFFER_MINUTES, MAX_EXTRA_MINUTES,
} from "@/lib/config";
import type { FormValues } from "@/lib/form";
import { formatDuration } from "@/lib/time";
import type { Direction } from "@/lib/types";

const inputStyle =
  "mt-1 h-12 w-full rounded-lg border border-slate-400 bg-white px-3 text-base font-normal";

const DIRECTIONS: { id: Direction; name: string }[] = [
  { id: "to-airport", name: "Ithaca → airport" },
  { id: "to-ithaca", name: "Airport → Ithaca" },
];

// Submitting goes to /results with the answers in the URL, so results can be
// bookmarked or sent to a friend.
export function SearchForm({ values, today }: { values: FormValues; today: string }) {
  const [direction, setDirection] = useState(values.direction);
  const leaving = direction === "to-airport";
  const buffers = leaving ? AIRPORT_BUFFER_MINUTES : LANDING_BUFFER_MINUTES;
  const describe = (minutes: number) =>
    leaving ? `be there ${formatDuration(minutes)} early` : `${formatDuration(minutes)} to get out`;

  return (
    <form action="/results" className="grid gap-4 sm:grid-cols-2">
      <fieldset className="grid grid-cols-2 gap-1 rounded-xl bg-mist p-1 sm:col-span-2">
        <legend className="sr-only">Direction</legend>
        {DIRECTIONS.map((option) => (
          <label key={option.id}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 text-center font-semibold has-checked:bg-lake has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-amber-500">
            <input type="radio" name="direction" value={option.id} className="sr-only"
              checked={direction === option.id} onChange={() => setDirection(option.id)} />
            {option.name}
          </label>
        ))}
      </fieldset>

      <label className="text-sm font-semibold sm:col-span-2">
        {leaving ? "Flying out of" : "Landing at"}
        <select name="airport" required defaultValue={values.airport} className={inputStyle}>
          <option value="">Choose an airport</option>
          {Object.entries(AIRPORTS).map(([code, airport]) => (
            <option key={code} value={code}>{airport.name} ({code})</option>
          ))}
        </select>
      </label>

      <label className="text-sm font-semibold">
        {leaving ? "Takeoff date" : "Landing date"}
        <input type="date" name="date" required min={today}
          defaultValue={values.date} className={inputStyle} />
      </label>
      <label className="text-sm font-semibold">
        {leaving ? "Takeoff time" : "Landing time"}
        <input type="time" name="time" required defaultValue={values.time} className={inputStyle} />
      </label>

      <label className="text-sm font-semibold">
        Flight type
        <select name="type" defaultValue={values.type} className={inputStyle}>
          <option value="domestic">Domestic ({describe(buffers.domestic)})</option>
          <option value="international">International ({describe(buffers.international)})</option>
        </select>
      </label>
      <label className="text-sm font-semibold">
        {leaving ? "Extra minutes for traffic" : "Extra minutes for delays"}
        <input type="number" name="buffer" min={0} max={MAX_EXTRA_MINUTES} step={1}
          defaultValue={values.buffer} className={inputStyle} />
      </label>

      {/* Keeps the chosen bus company when you search again. */}
      <input type="hidden" name="source" value={values.source} />
      <button className="h-12 cursor-pointer rounded-lg bg-brand text-lg font-bold text-white hover:brightness-90 sm:col-span-2">
        {leaving ? "Find my way there" : "Find my way back"}
      </button>
    </form>
  );
}
