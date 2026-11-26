import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-4">
        <h1 className="text-6xl font-bold text-neutral-900">404</h1>
        <h2 className="text-2xl font-semibold text-neutral-800">Page Not Found</h2>
        <p className="text-neutral-600">
          The creative space or page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Return Home
        </Link>
      </div>
    </main>
  );
}
