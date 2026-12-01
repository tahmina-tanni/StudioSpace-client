import BecomeHostLink from "@/components/BecomeHostLink";
import { ShieldCheck, HeartHandshake, Zap, Clock, CheckCircle2 } from "lucide-react";

export default function HostGuarantee() {
  const perks = [
    {
      title: "$1,000,000 Space Protection",
      description: "Every qualifying booking includes comprehensive property and equipment damage coverage."
    },
    {
      title: "Verified Creator Community",
      description: "Identity and portfolio verification ensure respectful, qualified creators in your space."
    },
    {
      title: "Automated Payouts",
      description: "Direct bank payouts triggered within 24 hours of successful session completions."
    },
    {
      title: "Custom House Rules",
      description: "Set your own crew limits, noise restrictions, loading dock times, and equipment policies."
    }
  ];

  return (
    <section id="about-us" className="bg-neutral-900 py-20 lg:py-28 text-white relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Text */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-amber-300">
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              <span>Host Protection & Creator Care</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl leading-tight">
              Share your space with confidence and complete peace of mind.
            </h2>

            <p className="text-base text-neutral-300 sm:text-lg leading-relaxed">
              StudioSpace connects professional studio owners with visionary filmmakers, photographers, audio engineers, and indie creators. We handle contracts, payments, and protection so you can focus on building your community.
            </p>

            <div className="pt-2">
              <BecomeHostLink
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-7 py-3.5 text-base font-semibold text-neutral-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                <span>List Your Studio Today</span>
              </BecomeHostLink>
            </div>
          </div>

          {/* Right Perks Grid */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {perks.map((perk, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition hover:border-amber-400/40 hover:bg-white/10"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400/20 text-amber-400 mb-4">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">
                    {perk.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-neutral-400">
                    {perk.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
