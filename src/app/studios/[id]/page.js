import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioDetailsClient from "./StudioDetailsClient";

// Opt this route into blocking (non-instant) dynamic rendering.
// Required because: (a) studio data is user-generated and must be fetched fresh
// per request with cache:"no-store", and (b) nextConfig.cacheComponents is
// enabled globally, which forbids the `export const dynamic` segment config.
// `instant = false` is the compatible alternative for this Next.js 16 setup.
export const instant = false;

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Studio Details Page — Server Component.
 *
 * Fetches the studio from the public MongoDB-backed API endpoint:
 *   GET /api/studios/:id
 *
 * Error handling:
 *   - HTTP 400 (invalid ObjectId) → notFound()
 *   - HTTP 404 (studio not found) → notFound()
 *   - Network / backend unavailable → renders an error state (does NOT call notFound)
 *   - Unexpected response shape    → renders an error state
 *
 * No authentication is required — GET /api/studios/:id is a public endpoint.
 * No static params are pre-generated — the route renders dynamically on demand.
 */
export default async function StudioDetailsPage({ params }) {
  const resolvedParams = await params;
  const studioId = resolvedParams?.id;

  // ── Fetch from backend ────────────────────────────────────────────────────
  let studio = null;
  let fetchError = null;
  let isNotFound = false;

  try {
    const res = await fetch(`${API_BASE}/api/studios/${studioId}`, {
      cache: "no-store", // Studio data may be edited by hosts; always serve fresh
    });

    if (res.status === 400 || res.status === 404) {
      // Invalid ObjectId format or studio genuinely not found
      isNotFound = true;
    } else if (!res.ok) {
      // 5xx or unexpected HTTP error — backend is up but returned an error
      fetchError = `The studio could not be loaded (server responded with status ${res.status}).`;
    } else {
      const json = await res.json().catch(() => null);

      if (!json || json.success !== true || !json.data) {
        // Unexpected response shape — do not pass malformed data to client
        fetchError = "The studio data could not be read. Please try again shortly.";
      } else {
        studio = json.data;
      }
    }
  } catch {
    // Network failure, DNS error, or backend completely unavailable
    fetchError =
      "The studio service is temporarily unavailable. Please check your connection or try again in a moment.";
  }

  if (isNotFound) {
    notFound();
  }

  // ── Backend-unavailable / unexpected error state ──────────────────────────
  if (fetchError) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-24">
          <div className="max-w-md w-full rounded-3xl border border-neutral-200 bg-white p-10 shadow-sm text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-neutral-900">Studio Unavailable</h1>
            <p className="text-sm text-neutral-500 leading-relaxed">{fetchError}</p>
            <Link
              href="/studios"
              className="inline-block mt-2 rounded-xl bg-neutral-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-neutral-800 transition"
            >
              Back to Explore Studios
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Happy path ────────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <StudioDetailsClient studio={studio} />
      <Footer />
    </div>
  );
}
