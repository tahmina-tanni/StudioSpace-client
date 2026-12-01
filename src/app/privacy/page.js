import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-5">
          <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white">Privacy Policy</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            StudioSpace collects only the account, studio listing, and booking details needed to authenticate users via HTTPOnly session cookies and coordinate studio reservations.
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Private host email addresses are excluded from public studio listings, and sensitive authentication credentials are never exposed in client responses.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
