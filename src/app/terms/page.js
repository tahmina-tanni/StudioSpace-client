import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-5">
          <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white">Terms of Service</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            StudioSpace connects independent creative hosts and guests. Hosts are responsible for accurate studio pricing, capacity limits, and equipment availability.
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            All booking requests start in Pending status until confirmed by the studio host. Guests may cancel Pending bookings prior to confirmation.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
