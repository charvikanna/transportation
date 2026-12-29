export function SiteFooter() {
  return (
    <footer className="bg-lake text-sm text-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-2">
        <div>
          <p className="text-base font-bold">Confirm times with the bus company before you book.</p>
          <p className="mt-2 text-white/80">
            Schedules change. All times shown are New York time.
          </p>
        </div>
        <div className="text-white/80">
          <p>
            Contains information from the{" "}
            <a className="underline" href="https://www.transit.land/feeds/f-9-flixbus">
              Flix GTFS feed
            </a>
            , made available under the{" "}
            <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/">
              Open Database License
            </a>
            .
          </p>
          <p className="mt-2">
            A student project. Not affiliated with Cornell University or any bus company.
          </p>
        </div>
      </div>
    </footer>
  );
}
