import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="max-w-lg w-full rounded-3xl border border-neutral-200/80 bg-white p-10 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 space-y-6">
          {/* Creative Studio SVG Illustration */}
          <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-3xl bg-amber-50 dark:bg-amber-500/10">
            <svg
              viewBox="0 0 120 120"
              className="h-24 w-24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="20" y="34" width="80" height="54" rx="12" className="fill-neutral-900 dark:fill-neutral-800" />
              <circle cx="60" cy="61" r="18" className="fill-amber-500/20 stroke-amber-500" strokeWidth="4" />
              <circle cx="60" cy="61" r="8" className="fill-amber-400" />
              <rect x="44" y="22" width="32" height="12" rx="4" className="fill-amber-500" />
              <circle cx="84" cy="46" r="4" className="fill-emerald-400" />
              <path d="M16 96H104" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>

          <div className="space-y-2">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
              Error 404
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-4xl">
              Studio Not Found
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              This creative space or page has wrapped production or moved to a new location.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="w-full sm:w-auto rounded-xl bg-neutral-900 px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800 dark:bg-amber-500 dark:text-neutral-950 dark:hover:bg-amber-400"
            >
              Return Home
            </Link>
            <Link
              href="/studios"
              className="w-full sm:w-auto rounded-xl border border-neutral-300 bg-white px-6 py-3 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
            >
              Explore Studios
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
