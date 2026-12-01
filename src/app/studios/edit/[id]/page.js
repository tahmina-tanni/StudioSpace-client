import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EditStudioClient from "./EditStudioClient";

export const instant = false;

export default async function EditStudioPage({ params }) {
  const resolvedParams = await params;
  const studioId = resolvedParams?.id;

  if (!studioId) {
    notFound();
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  let studio = null;
  let fetchError = null;

  try {
    const response = await fetch(`${apiBaseUrl}/api/studios/${studioId}`, {
      cache: "no-store"
    });

    if (response.status === 400 || response.status === 404) {
      notFound();
    }

    if (!response.ok) {
      fetchError = `Failed to load studio details (HTTP ${response.status}).`;
    } else {
      const json = await response.json();
      if (!json || json.success !== true || !json.data || typeof json.data !== "object") {
        fetchError = "Received an unexpected response format from the server.";
      } else {
        studio = json.data;
      }
    }
  } catch {
    fetchError = "Unable to connect to the server. Please try again later.";
  }

  if (fetchError) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-24">
          <div className="max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-bold text-neutral-900">Unable to Load Studio</h1>
            <p className="mt-2 text-sm text-neutral-600">{fetchError}</p>
            <div className="mt-6">
              <Link
                href="/my-listings"
                className="inline-block rounded-xl bg-neutral-900 px-6 py-3 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                Back to My Listings
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <EditStudioClient studio={studio} />
      <Footer />
    </div>
  );
}
