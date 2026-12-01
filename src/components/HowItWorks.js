import { Search, Calendar, ShieldCheck, Sparkles } from "lucide-react";
import { bookingSteps } from "@/data/mockData";

export default function HowItWorks() {
  const getStepIcon = (iconName) => {
    switch (iconName) {
      case "Search":
        return <Search className="h-6 w-6 text-neutral-900" />;
      case "Calendar":
        return <Calendar className="h-6 w-6 text-neutral-900" />;
      case "ShieldCheck":
        return <ShieldCheck className="h-6 w-6 text-neutral-900" />;
      case "Sparkles":
        return <Sparkles className="h-6 w-6 text-neutral-900" />;
      default:
        return <Search className="h-6 w-6 text-neutral-900" />;
    }
  };

  return (
    <section id="how-it-works" className="bg-neutral-50 py-20 lg:py-28 dark:bg-neutral-900/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-block rounded-md bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wider text-amber-800 uppercase dark:bg-amber-500/20 dark:text-amber-300">
            Simple 4-Step Flow
          </div>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-4xl">
            How Booking Works on StudioSpace
          </h2>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
            Booking professional production spaces has never been simpler. No endless back-and-forth emails, just instant access.
          </p>
        </div>

        {/* 4 Steps */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {bookingSteps.map((stepItem, index) => (
            <div
              key={index}
              className="relative flex flex-col rounded-2xl border border-neutral-200/80 bg-white p-7 shadow-sm transition hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
            >
              {/* Step Number Top Badge */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                  {getStepIcon(stepItem.icon)}
                </div>
                <span className="text-3xl font-black text-neutral-200 dark:text-neutral-700">
                  {stepItem.step}
                </span>
              </div>

              <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-2">
                {stepItem.title}
              </h3>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {stepItem.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
