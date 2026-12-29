import type { Metadata } from "next";
import { connection } from "next/server";
import { getFeedInfo } from "@/lib/db";
import { formatDay, formatTime } from "@/lib/time";

export const metadata: Metadata = { title: "About the data" };

export default async function About() {
  await connection(); // read the database on every visit, not once at build time
  const feed = getFeedInfo();
  const sources = [
    {
      name: "FlixBus",
      status: "Real schedule",
      text: "Comes from Flix's public schedule file. It has no prices, delays or sold-out buses.",
    },
    {
      name: "OurBus",
      status: "Made-up samples",
      text: "OurBus has no public schedule file and does not allow copying from its site. Its trips here only test the design.",
    },
    {
      name: "Uber and Lyft",
      status: "Rough estimate",
      text: "A guess from distance. Real prices change with demand, and a driver may not be available.",
    },
    {
      name: "Transfers",
      status: "Rough estimate",
      text: "Our guess at the time between the bus stop and the airport. Allow more late at night.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-bold">About the data</h1>
      <p className="mt-3 max-w-2xl">
        {feed
          ? `Bus times were last checked ${formatDay(feed.lastChecked)} at ${formatTime(feed.lastChecked)}. `
          : "Bus times have not been downloaded yet. "}
        Always confirm with the bus company before you book.
      </p>
      <ul className="mt-8 divide-y divide-slate-300 border-y border-slate-300">
        {sources.map((s) => (
          <li key={s.name} className="grid gap-x-8 gap-y-1 py-5 md:grid-cols-[12rem_12rem_1fr]">
            <h2 className="text-xl font-bold">{s.name}</h2>
            <p className="font-semibold text-lake">{s.status}</p>
            <p>{s.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
