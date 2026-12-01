"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Sparkles,
  Users,
  Clock,
  Building2,
  MessageSquare
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import BookingModal from "@/components/BookingModal";

export default function StudioDetailsClient({ studio }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const galleryImages = Array.from(
    new Set(
      [
        studio.imageUrl,
        ...(Array.isArray(studio.galleryImages) ? studio.galleryImages : [])
      ].filter((url) => typeof url === "string" && url.trim().length > 0)
    )
  );

  const safeImageIndex = activeImageIndex < galleryImages.length ? activeImageIndex : 0;

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const handleBookClick = () => {
    if (isPending) {
      return;
    }

    if (!session?.user) {
      toast.info("Please log in to book this studio.");
      const target = encodeURIComponent(`/studios/${studio._id}`);
      router.push(`/login?callbackUrl=${target}`);
      return;
    }

    setIsBookingModalOpen(true);
  };

  return (
    <div className="flex-1 bg-neutral-50/60 pb-24">
      {/* Navigation Breadcrumb Bar */}
      <div className="border-b border-neutral-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/studios"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 transition hover:text-amber-600"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Explore Studios</span>
          </Link>

          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700">
            {studio.category}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        {/* Studio Header */}
        <div className="space-y-3 pb-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
              {studio.badge || "Verified Space"}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-neutral-500">
              <MapPin className="h-4 w-4 text-neutral-400" />
              <span className="font-medium text-neutral-700">{studio.location}</span>
            </div>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl">
            {studio.title}
          </h1>

          <div className="flex items-center gap-2 text-sm text-neutral-600 pt-1">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-bold text-neutral-900">{studio.rating}</span>
            </div>
            <span className="text-neutral-300">•</span>
            <span>{studio.reviewsCount} verified reviews</span>
            <span className="text-neutral-300">•</span>
            {/* Backend field: hostName (was: host) */}
            <span className="text-neutral-500">Hosted by {studio.hostName}</span>
          </div>
        </div>

        {/* Studio Image Gallery Carousel */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-neutral-100 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
            <div className="relative aspect-[16/9] w-full max-h-[540px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={galleryImages[safeImageIndex] || studio.imageUrl}
                alt={`${studio.title} — photo ${safeImageIndex + 1}`}
                className="h-full w-full object-cover object-center transition-all duration-300"
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous photo"
                    className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900/70 text-white backdrop-blur-sm transition hover:bg-neutral-900"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next photo"
                    className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900/70 text-white backdrop-blur-sm transition hover:bg-neutral-900"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-4 right-4 rounded-full bg-neutral-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    {safeImageIndex + 1} / {galleryImages.length}
                  </div>
                </>
              )}
            </div>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    idx === safeImageIndex
                      ? "border-amber-500 ring-2 ring-amber-500/30"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={`${studio.title} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Layout Content: Two Columns (Details + Booking Card) */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-3">
          {/* Left Column: Studio Specs, Host, Features, Reviews (span 2) */}
          <div className="space-y-10 lg:col-span-2">
            {/* At A Glance Features Grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                  <Clock className="h-4 w-4 text-amber-600" />
                  <span>Rate</span>
                </div>
                {/* Backend field: hourlyRate (was: pricePerHour) */}
                <div className="mt-2 text-xl font-extrabold text-neutral-900">
                  ${studio.hourlyRate}
                  <span className="text-xs font-normal text-neutral-500">/hr</span>
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                  <Building2 className="h-4 w-4 text-amber-600" />
                  <span>Category</span>
                </div>
                <div className="mt-2 truncate text-base font-bold text-neutral-900">
                  {studio.category}
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                  <Users className="h-4 w-4 text-amber-600" />
                  <span>Capacity</span>
                </div>
                <div className="mt-2 text-base font-bold text-neutral-900">
                  {studio.capacity ? `${studio.capacity} people` : "Verified Host"}
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                  <ShieldCheck className="h-4 w-4 text-amber-600" />
                  <span>Insurance</span>
                </div>
                <div className="mt-2 text-base font-bold text-neutral-900">
                  Covered
                </div>
              </div>
            </div>

            {/* Description Section */}
            <section className="space-y-4 rounded-3xl border border-neutral-200/70 bg-white p-8 shadow-xs">
              <h2 className="text-xl font-bold text-neutral-900">About this studio</h2>
              {/* Backend field: overview (was: description) */}
              <p className="text-base leading-relaxed text-neutral-600">
                {studio.overview}
              </p>
              <div className="border-t border-neutral-100 pt-4 text-sm text-neutral-500 leading-relaxed">
                Whether you are filming high-end commercial projects, recording multi-track sessions, or hosting workshops,
                this workspace is soundproofed, climate-controlled, and equipped with dedicated high-speed fiber internet.
              </div>
            </section>

            {/* Equipment & Features Section */}
            <section className="space-y-6 rounded-3xl border border-neutral-200/70 bg-white p-8 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-neutral-900">Equipment &amp; Features</h2>
                <p className="text-sm text-neutral-500 mt-1">
                  All listed gear is tested and available during your booking.
                </p>
              </div>

              {studio.features && studio.features.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {studio.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-xl border border-neutral-100 bg-neutral-50/50 p-3.5 transition hover:bg-neutral-50"
                    >
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                      <span className="text-sm font-medium text-neutral-800">{feature}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-400 italic">No features listed for this studio.</p>
              )}
            </section>

            {/* Host Section */}
            <section className="space-y-5 rounded-3xl border border-neutral-200/70 bg-white p-8 shadow-xs">
              <h2 className="text-xl font-bold text-neutral-900">Meet your host</h2>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-neutral-100 pb-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-2xl font-black text-white shadow-inner">
                    {/* Backend field: hostName (was: host) */}
                    {studio.hostName?.charAt(0) ?? "H"}
                  </div>
                  <div>
                    {/* Backend field: hostName (was: host) */}
                    <h3 className="text-lg font-bold text-neutral-900">{studio.hostName}</h3>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Verified Studio Host</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-neutral-600">
                  <div className="rounded-xl bg-neutral-50 px-4 py-2 text-center border border-neutral-100">
                    <span className="block font-bold text-neutral-900">{studio.rating} ★</span>
                    <span className="text-xs text-neutral-400">Rating</span>
                  </div>
                  <div className="rounded-xl bg-neutral-50 px-4 py-2 text-center border border-neutral-100">
                    <span className="block font-bold text-neutral-900">{studio.reviewsCount}</span>
                    <span className="text-xs text-neutral-400">Reviews</span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed">
                Experienced studio engineer and producer dedicated to fostering a clean, respectful, and productive creative environment for artists and teams across the city.
              </p>
            </section>

            {/* Ratings & Reviews Section */}
            <section className="space-y-6 rounded-3xl border border-neutral-200/70 bg-white p-8 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-neutral-900">Ratings &amp; Reviews</h2>
                  <div className="mt-1 flex items-center gap-2 text-sm text-neutral-600">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                      <span className="font-extrabold text-neutral-900 text-lg">{studio.rating}</span>
                    </div>
                    <span>•</span>
                    <span className="font-medium text-neutral-700">{studio.reviewsCount} total ratings</span>
                  </div>
                </div>
              </div>

              {/* Informational Empty State for Individual Customer Reviews */}
              <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-neutral-900">Individual review comments</h3>
                <p className="mx-auto mt-1 max-w-sm text-xs text-neutral-500 leading-relaxed">
                  Written reviews are currently being imported from our verified booking log.
                  Check back after booking your session!
                </p>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Booking & Pricing Card (span 1) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-lg shadow-neutral-100/80">
              {/* Header Price */}
              <div className="flex items-baseline justify-between border-b border-neutral-100 pb-5">
                <div>
                  {/* Backend field: hourlyRate (was: pricePerHour) */}
                  <span className="text-3xl font-extrabold text-neutral-900">${studio.hourlyRate}</span>
                  <span className="text-sm font-medium text-neutral-500"> / hour</span>
                </div>
                <div className="flex items-center gap-1 text-sm font-bold text-neutral-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>{studio.rating}</span>
                </div>
              </div>

              {/* Booking Notice */}
              <div className="space-y-3">
                <div className="rounded-xl bg-amber-50 p-4 border border-amber-200/60">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-900 leading-relaxed">
                      <span className="font-bold">Instant Confirmation:</span> This space supports direct booking with verified host equipment check.
                    </div>
                  </div>
                </div>
              </div>

              {/* Booking Action Button */}
              <button
                type="button"
                onClick={handleBookClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 py-4 px-6 text-sm font-bold text-white shadow-md transition hover:bg-neutral-800 active:scale-[0.98]"
              >
                <Calendar className="h-4 w-4 text-amber-400" />
                <span>Book This Studio</span>
              </button>

              {/* Trust Guarantee Note */}
              <div className="space-y-2 pt-2 text-center text-xs text-neutral-500">
                <p className="flex items-center justify-center gap-1.5 font-medium text-neutral-700">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>$1,000,000 Host &amp; Property Protection</span>
                </p>
                <p className="text-[11px] text-neutral-400">
                  Free cancellation up to 48 hours prior to start time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal — receives full MongoDB-backed studio object */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        studio={studio}
      />
    </div>
  );
}
