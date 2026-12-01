"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import BecomeHostLink from "@/components/BecomeHostLink";
import { ChevronLeft, ChevronRight, MapPin, ArrowRight, ShieldCheck } from "lucide-react";
import { heroSlides } from "@/data/mockData";

export default function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  return (
    <section className="relative overflow-hidden bg-neutral-950 py-16 text-white lg:py-24">
      {/* Background Slides */}
      <div className="absolute inset-0">
        {heroSlides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === currentSlide ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* Background Image with Gradient Overlay */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={slide.title}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/50" />
            <div className="absolute inset-0 bg-neutral-950/30" />
          </div>
        ))}
      </div>

      {/* Hero Content Container */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Text Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-amber-300 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              {heroSlides[currentSlide].tagline}
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl max-w-3xl leading-[1.1]">
              {heroSlides[currentSlide].title}
            </h1>

            <p className="text-lg text-neutral-300 sm:text-xl max-w-2xl leading-relaxed">
              {heroSlides[currentSlide].description}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link
                href="/studios"
                className="inline-flex items-center gap-2.5 rounded-xl bg-amber-500 px-7 py-3.5 text-base font-semibold text-neutral-950 shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-400 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Explore Studios</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <BecomeHostLink
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>Become a Host</span>
              </BecomeHostLink>
            </div>

            {/* Platform Trust Highlights */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-medium text-neutral-400 border-t border-white/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                <span>Verified Hosts & Gear</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span>Zero Hidden Fees</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span>Instant & Request Bookings</span>
              </div>
            </div>
          </div>

          {/* Right Floating Studio Badge */}
          <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
            <div className="w-80 rounded-2xl border border-white/15 bg-neutral-900/80 p-5 shadow-2xl backdrop-blur-xl">
              <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold mb-1">
                Currently Spotlighting
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-white mb-2">
                <MapPin className="h-4 w-4 text-neutral-400" />
                <span>{heroSlides[currentSlide].location}</span>
              </div>
              <div className="flex items-baseline justify-between pt-3 border-t border-white/10">
                <span className="text-xs text-neutral-400">Starting from</span>
                <span className="text-2xl font-bold text-amber-400">
                  {heroSlides[currentSlide].rate}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6">
          {/* Indicators */}
          <div className="flex items-center gap-2.5">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrentSlide(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === currentSlide
                    ? "w-8 bg-amber-400"
                    : "w-2.5 bg-white/30 hover:bg-white/60"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Arrows */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Next Slide"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
