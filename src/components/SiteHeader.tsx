import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="bg-lake text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 py-2 sm:px-6">
        <Link href="/" className="mr-auto py-2 text-lg font-bold">Ithaca to Airport</Link>
        <nav aria-label="Main" className="flex gap-5 text-sm font-medium">
          <Link href="/#airports" className="py-3 hover:underline">Airports</Link>
          <Link href="/how-it-works" className="py-3 hover:underline">How it works</Link>
          <Link href="/about" className="py-3 hover:underline">About the data</Link>
        </nav>
      </div>
    </header>
  );
}
