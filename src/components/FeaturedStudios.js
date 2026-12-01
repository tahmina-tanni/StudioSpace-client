"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Star, MapPin, ArrowRight, AlertCircle, Building2 } from "lucide-react";

const FALLBACK_STUDIO_IMAGE =
  "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200&auto=format&fit=crop";

export default function FeaturedStudios() {
  const [studios, setStudios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);

  const fetchStudios = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBaseUrl}/api/studios?limit=6`, {
        cache: "no-store",
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`Failed to load featured studios (HTTP ${response.status}).`);
      }

      const json = await response.json();

      if (!json || json.success !== true || !Array.isArray(json.data)) {
        throw new Error("Received an unexpected response format from the server.");
      }

      setStudios(json.data.slice(0, 6));
    } catch (err) {
      if (err.name === "AbortError") {
        return;
      }
      setError(err.message || "Unable to connect to the server. Please try again.");
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchStudios();
    });
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchStudios]);

  return (
    <section className="bg-neutral-50 py-20 lg:py-28 dark:bg-neutral-900/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end mb-12">
          <div>
            <div className="inline-block rounded-md bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wider text-amber-800 uppercase dark:bg-amber-500/20 dark:text-amber-300">
              Handpicked Production Sets
            </div>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-4xl">
              Featured Creative Studios
            </h2>
            <p className="mt-2 text-base text-neutral-600 dark:text-neutral-400 max-w-2xl">
              Curated workspaces renowned for exceptional natural light, professional equipment rosters, and stellar host reviews.
            </p>
          </div>

          <Link
            href="/studios"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 transition hover:text-amber-600 dark:text-neutral-200"
          >
            <span>View All Studios</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 6 Studio Cards Grid / Loading / Error / Empty States */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <div
                key={index}
                className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm animate-pulse"
              >
                <div className="aspect-[16/10] w-full bg-neutral-200" />
                <div className="flex flex-1 flex-col p-6 space-y-4">
                  <div className="flex justify-between">
                    <div className="h-3 w-1/2 rounded bg-neutral-200" />
                    <div className="h-3 w-12 rounded bg-neutral-200" />
                  </div>
                  <div className="h-5 w-3/4 rounded bg-neutral-200" />
                  <div className="flex gap-2">
                    <div className="h-5 w-16 rounded bg-neutral-100" />
                    <div className="h-5 w-20 rounded bg-neutral-100" />
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-4">
                    <div className="h-6 w-20 rounded bg-neutral-200" />
                    <div className="h-8 w-24 rounded-lg bg-neutral-200" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600 mb-4">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-neutral-900">
              Unable to load featured studios
            </h3>
            <p className="mt-2 text-sm text-neutral-600 max-w-md mx-auto">
              {error}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setIsLoading(true);
                  fetchStudios();
                }}
                className="rounded-xl bg-neutral-900 px-6 py-3 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 transition"
              >
                Retry
              </button>
            </div>
          </div>
        ) : studios.length === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mb-4">
              <Building2 className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-neutral-900">
              No studios available yet
            </h3>
            <p className="mt-2 text-sm text-neutral-600 max-w-md mx-auto">
              Check back soon or explore our studio directory for upcoming creative workspaces.
            </p>
            <div className="mt-6">
              <Link
                href="/studios"
                className="inline-block rounded-xl bg-neutral-900 px-6 py-3 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 transition"
              >
                Explore Studios
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {studios.map((studio) => {
              const rating = typeof studio.rating === "number" ? studio.rating : 0;
              const reviewsCount =
                typeof studio.reviewsCount === "number" ? studio.reviewsCount : 0;
              const features = Array.isArray(studio.features) ? studio.features : [];
              const hourlyRate = Number.isFinite(Number(studio.hourlyRate))
                ? Number(studio.hourlyRate)
                : 0;

              return (
                <article
                  key={studio._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
                >
                  {/* Image Container with Consistent Ratio */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={studio.imageUrl || FALLBACK_STUDIO_IMAGE}
                      alt={studio.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Badge Overlay */}
                    {studio.badge && (
                      <div className="absolute top-3 left-3">
                        <span className="rounded-full bg-neutral-900/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                          {studio.badge}
                        </span>
                      </div>
                    )}

                    {/* Category Pill */}
                    <div className="absolute bottom-3 left-3">
                      <span className="rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-neutral-800 shadow-sm backdrop-blur-md">
                        {studio.category}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-6">
                    {/* Location and Rating */}
                    <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
                      <div className="flex items-center gap-1 font-medium truncate">
                        <MapPin className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{studio.location}</span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Star
                          className={`h-3.5 w-3.5 ${
                            rating > 0
                              ? "fill-amber-400 text-amber-400"
                              : "text-neutral-300"
                          }`}
                        />
                        <span className="font-bold text-neutral-800">
                          {rating > 0 ? rating : "New"}
                        </span>
                        <span className="text-neutral-400">({reviewsCount})</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-neutral-900 transition-colors group-hover:text-amber-600 line-clamp-1 dark:text-white">
                      <Link href={`/studios/${studio._id}`}>
                        {studio.title}
                      </Link>
                    </h3>

                    {/* Features Tags */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {features.slice(0, 3).map((feat, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>

                    {/* Card Footer: Rate & Booking Action */}
                    <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4">
                      <div>
                        <span className="text-xl font-extrabold text-neutral-900">
                          ${hourlyRate}
                        </span>
                        <span className="text-xs text-neutral-500"> / hour</span>
                      </div>

                      <Link
                        href={`/studios/${studio._id}`}
                        className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
