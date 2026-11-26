import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="max-w-3xl space-y-6">
        <div className="inline-block rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700">
          Peer-to-Peer Creative Studio Platform
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-neutral-900">
          Welcome to <span className="text-blue-600">StudioSpace</span>
        </h1>
        <p className="text-lg text-neutral-600 sm:text-xl">
          Discover, book, and share production studios, photography sets, podcast rooms, and creative workspaces directly with verified hosts.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <span className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">
            Explore Studios (Coming Soon)
          </span>
          <span className="rounded-lg border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-neutral-700 shadow-sm">
            List Your Studio
          </span>
        </div>
      </div>
    </main>
  );
}
