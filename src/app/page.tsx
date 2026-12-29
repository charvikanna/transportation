import Link from "next/link";
import { HeroPicture } from "@/components/HeroPicture";
import { SearchForm } from "@/components/SearchForm";
import { AIRPORTS, STOP_NAMES, TRANSFERS } from "@/lib/config";
import { readForm } from "@/lib/form";
import { formatDuration, localDay } from "@/lib/time";
import type { AirportCode } from "@/lib/types";

// The real bus stops that connect to an airport, from config.ts.
function connections(airport: AirportCode) {
  return Object.entries(STOP_NAMES).flatMap(([stop, name]) => {
    const transfer = TRANSFERS[stop]?.[airport];
    return transfer ? [{ name, ...transfer }] : [];
  });
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const form = readForm(await searchParams);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#3f8fa8]">
        <HeroPicture />
        <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-56 sm:px-6 sm:pt-14 lg:pb-20">
          <div id="search" className="max-w-xl rounded-2xl bg-white p-5 shadow-xl sm:p-7">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              Get between Ithaca and your flight
            </h1>
            <p className="mt-2 mb-5">
              Enter your flight and see which buses work, with time to spare.
            </p>
            {/* The key resets the form when you pick a different airport below. */}
            <SearchForm key={form.airport} values={form} today={localDay(new Date())} />
          </div>
        </div>
      </section>

      <section id="airports" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-3xl font-bold">How to reach each airport</h2>
        <p className="mt-2 max-w-2xl">
          No bus in our schedule data stops at these airports, so you change to a train, bus or
          taxi for the last part. Transfer times are our estimates.
        </p>
        <ul className="mt-6 divide-y divide-slate-300 border-y border-slate-300">
          {(Object.keys(AIRPORTS) as AirportCode[]).map((code) => (
            <li key={code} className="grid items-center gap-x-6 gap-y-2 py-5 md:grid-cols-[14rem_1fr_auto]">
              <h3>
                <span className="text-3xl font-bold text-lake">{code}</span>
                <span className="block">{AIRPORTS[code].name}</span>
              </h3>
              <ul className="space-y-1">
                {connections(code).map((c) => (
                  <li key={c.name}>
                    <strong>{c.name}</strong>, then {c.how} (about {formatDuration(c.minutes)})
                  </li>
                ))}
                {connections(code).length === 0 && (
                  <li>
                    <strong>Uber or Lyft</strong>, about{" "}
                    {formatDuration(AIRPORTS[code].driveMinutes)} from campus
                  </li>
                )}
              </ul>
              <Link href={`/?airport=${code}#search`}
                className="inline-flex min-h-11 items-center font-semibold text-brand underline">
                Search {code}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
