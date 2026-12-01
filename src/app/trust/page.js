import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function TrustPage() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-5">
          <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white">Trust &amp; Safety</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Every mutation endpoint on StudioSpace enforces server-side session validation and strict ownership checks so only verified studio hosts can edit or remove their own spaces.
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Confirmed booking time slots are protected against overlapping reservations to ensure reliable scheduling for production crews.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
