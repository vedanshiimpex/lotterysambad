import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-6xl font-extrabold text-navy">404</p>
      <h1 className="mt-4 text-2xl font-bold text-navy">Page Not Found</h1>
      <p className="mx-auto mt-3 max-w-md text-slate-600">
        The page you are looking for does not exist or may have moved. Check the address, or use one of the links
        below to find today&apos;s result.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-lg bg-navy px-5 py-3 font-semibold text-white no-underline hover:bg-navy-700">
          Go to Home
        </Link>
        <Link href="/lottery-sambad-result-today" className="rounded-lg border border-navy px-5 py-3 font-semibold text-navy no-underline hover:bg-navy-50">
          Today&apos;s Result
        </Link>
        <Link href="/old-lottery-sambad-result" className="rounded-lg border border-navy px-5 py-3 font-semibold text-navy no-underline hover:bg-navy-50">
          Search Old Results
        </Link>
        <Link href="/lottery-sambad-chart" className="rounded-lg border border-navy px-5 py-3 font-semibold text-navy no-underline hover:bg-navy-50">
          Result Chart
        </Link>
      </div>
    </div>
  );
}
