import type { Metadata } from "next";
import Link from "next/link";
import { SearchForm } from "@/components/SearchForm";
import { TripCard, labelStyles } from "@/components/TripCard";
import { getFeedInfo } from "@/lib/db";
import { type FormValues, checkForm, readForm } from "@/lib/form";
import { getMessage } from "@/lib/messages";
import { getTravelDay } from "@/lib/ranking";
import { type SearchInput, type SourceFilter, search } from "@/lib/search";
import { formatDay, formatTime, localDay } from "@/lib/time";

export const metadata: Metadata = { title: "Your options" };

const FILTERS: { id: SourceFilter; name: string }[] = [
  { id: "all", name: "All" },
  { id: "flixbus", name: "FlixBus only" },
  { id: "ourbus", name: "OurBus only" },
];

type View = "main" | "otherDay" | "estimates" | "samples";

// This runs on the server, so it can read the database directly.
export default async function ResultsPage({ searchParams }: PageProps<"/results">) {
  const params = await searchParams;
  const form = readForm(params);
  const checked = checkForm(form);

  if ("error" in checked) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="text-3xl font-bold">Check your flight details</h1>
        <p role="alert" className="my-5 rounded-lg bg-red-100 p-4 text-red-900">{checked.error}</p>
        <SearchForm values={form} today={localDay(new Date())} />
      </div>
    );
  }
  return <ResultsView input={checked} form={form} view={params.view} />;
}

function ResultsView({ input, form, view }: {
  input: SearchInput;
  form: FormValues;
  view: string | string[] | undefined;
}) {
  const { deadlines, results } = search(input);
  const leaving = input.direction === "to-airport";
  const feed = getFeedInfo();
  const travelDay = getTravelDay(deadlines);
  const scheduleMissing = !feed || travelDay < feed.firstDay || travelDay > feed.lastDay;
  const message = getMessage(input, results, scheduleMissing);

  const allTabs: { id: View; name: string; note?: string }[] = [
    { id: "main", name: "Same day" },
    {
      id: "otherDay",
      name: leaving ? "Day before" : "Next day",
      note: leaving
        ? "Plan for a long wait or a place to stay. Trains and shuttles can be limited late at night."
        : "You would need a place to stay the night you land.",
    },
    {
      id: "estimates",
      name: "Uber / Lyft",
      note: "A rough guess from distance, not a real quote.",
    },
    {
      id: "samples",
      name: "OurBus samples",
      note: "These trips are made up to test the site. Do not plan around them.",
    },
  ];
  // Only show tabs with something in them. The first one opens by default.
  const tabs = allTabs.filter((tab) => results[tab.id].length > 0);
  const tab = tabs.find((t) => t.id === view) ?? tabs[0];

  // The current search as a URL, with some values changed.
  const urlWith = (changes: Record<string, string>) =>
    `/results?${new URLSearchParams({ ...form, ...changes })}`;

  return (
    <>
      <div className="border-b border-slate-300 bg-mist">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <h1 className="text-2xl font-bold sm:text-3xl">
            {leaving ? `Ithaca to ${input.airport}` : `${input.airport} to Ithaca`}
          </h1>
          <p className="mt-1">
            {leaving ? "Takeoff" : "Landing"} {formatDay(deadlines.flightTime)} at{" "}
            {formatTime(deadlines.flightTime)}, {input.flightType}
          </p>
          <details className="mt-1">
            <summary className="inline-block min-h-11 cursor-pointer py-2.5 font-semibold text-lake underline">
              Edit search
            </summary>
            <div className="mt-2 max-w-xl rounded-xl bg-white p-5">
              <SearchForm key={urlWith({})} values={form} today={localDay(new Date())} />
            </div>
          </details>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="space-y-6">
          <div className="rounded-xl bg-lake p-5 text-white">
            <p>{leaving ? `Aim to reach ${input.airport} by` : `Plan to leave ${input.airport} after`}</p>
            <p className="text-4xl font-bold">{formatTime(deadlines.target)}</p>
            <p>{formatDay(deadlines.target)}</p>
            <p className="mt-3 text-sm text-white/85">
              {leaving
                ? `Be there no later than ${formatTime(deadlines.limit)}. We added ${input.extraMinutes} minutes for traffic.`
                : `You could be out by about ${formatTime(deadlines.limit)}. We added ${input.extraMinutes} minutes for delays.`}
            </p>
          </div>

          <nav aria-label="Bus company">
            <h2 className="mb-2 font-bold">Bus company</h2>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              {FILTERS.map((filter) => (
                <Link key={filter.id} href={urlWith({ source: filter.id })} scroll={false}
                  aria-current={filter.id === input.filter ? "true" : undefined}
                  className={`flex min-h-11 items-center rounded-lg border px-4 font-semibold ${
                    filter.id === input.filter
                      ? "border-lake bg-lake text-white"
                      : "border-slate-300 hover:bg-mist"
                  }`}>
                  {filter.name}
                </Link>
              ))}
            </div>
          </nav>

          <div className="hidden text-sm lg:block">
            <h2 className="mb-2 text-base font-bold">What the labels mean</h2>
            <ul className="space-y-2">
              <li><LabelTag name="Safe" /> Keeps all your extra time</li>
              <li><LabelTag name="Tight" /> Uses some of your extra time</li>
              <li><LabelTag name="Risky" /> {leaving ? "Cuts into check-in time" : "Needs a quick exit"}</li>
            </ul>
            <Link href="/how-it-works" className="mt-3 inline-block text-lake underline">
              How we work it out
            </Link>
          </div>
        </aside>

        <div>
          {!feed && (
            <p className="mb-5 rounded-lg bg-amber-100 p-4">
              Bus times have not been downloaded yet. Run <code>npm run refresh</code>.
            </p>
          )}
          {message && (
            <div role="status" className="mb-5 rounded-xl bg-amber-100 p-5">
              <h2 className="text-xl font-bold">{message.title}</h2>
              <p className="mt-1">{message.text}</p>
            </div>
          )}

          <nav aria-label="Trip options" className="flex gap-6 overflow-x-auto border-b border-slate-300">
            {tabs.map((t) => (
              <Link key={t.id} href={urlWith({ view: t.id })} scroll={false}
                aria-current={t === tab ? "page" : undefined}
                className={`-mb-px flex min-h-12 shrink-0 items-center border-b-3 font-semibold ${
                  t === tab ? "border-brand" : "border-transparent text-slate-600 hover:text-ink"
                }`}>
                {t.name} ({results[t.id].length})
              </Link>
            ))}
          </nav>

          {tab ? (
            <>
              {tab.note && <p className="mt-4">{tab.note}</p>}
              <ul className="mt-4 space-y-4">
                {results[tab.id].map((trip) => (
                  <TripCard key={trip.id} trip={trip} airport={input.airport} />
                ))}
              </ul>
            </>
          ) : (
            <p className="py-6">
              Nothing to show for this search. Try another date or bus company.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

function LabelTag({ name }: { name: keyof typeof labelStyles }) {
  return <span className={`mr-1 rounded px-2 py-0.5 font-bold ${labelStyles[name]}`}>{name}</span>;
}
