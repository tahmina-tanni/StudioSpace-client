"use client";

import { useState, useMemo, useEffect, useCallback, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, MapPin, Star, SlidersHorizontal, RotateCcw, Building2, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { studioCategories } from "@/data/mockData";

const FALLBACK_STUDIO_IMAGE =
  "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200&auto=format&fit=crop";

function resolveCategoryFromParam(rawCategory) {
  if (!rawCategory || typeof rawCategory !== "string") return "all";
  const normalized = rawCategory.trim().toLowerCase();
  const match = studioCategories.find(
    (cat) => cat.slug.toLowerCase() === normalized || cat.name.toLowerCase() === normalized
  );
  return match ? match.name : "all";
}

function ExploreStudiosContent() {
  const searchParams = useSearchParams();
  const urlCategoryParam = searchParams.get("category");

  const [studios, setStudios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(() =>
    resolveCategoryFromParam(urlCategoryParam)
  );
  const [maxPrice, setMaxPrice] = useState(200);

  // Sync category selection if URL query parameter changes while on /studios
  useEffect(() => {
    const resolved = resolveCategoryFromParam(urlCategoryParam);
    Promise.resolve().then(() => {
      setSelectedCategory(resolved);
    });
  }, [urlCategoryParam]);

  const abortControllerRef = useRef(null);

  const fetchStudios = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBaseUrl}/api/studios`, {
        cache: "no-store",
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`Failed to load studios (HTTP ${response.status}).`);
      }

      const json = await response.json();

      if (!json || json.success !== true || !Array.isArray(json.data)) {
        throw new Error("Received an unexpected response format from the server.");
      }

      const fetchedStudios = json.data;
      setStudios(fetchedStudios);

      const validRates = fetchedStudios
        .map((s) => Number(s.hourlyRate))
        .filter((rate) => Number.isFinite(rate) && rate >= 0);

      if (validRates.length > 0) {
        const highestRate = Math.max(...validRates);
        setMaxPrice(highestRate);
      } else {
        setMaxPrice(200);
      }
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

  // Derive min and max prices from fetched studios
  const priceLimits = useMemo(() => {
    const validRates = studios
      .map((s) => Number(s.hourlyRate))
      .filter((rate) => Number.isFinite(rate) && rate >= 0);

    if (validRates.length === 0) return { min: 0, max: 200 };

    const min = Math.min(...validRates);
    const max = Math.max(...validRates);
    return {
      min,
      max: max === min ? min + 5 : max
    };
  }, [studios]);

  // Filter studios based on search term, category, and price
  const filteredStudios = useMemo(() => {
    return studios.filter((studio) => {
      // Search matching title, location, or category
      const query = searchTerm.toLowerCase().trim();
      const title = typeof studio.title === "string" ? studio.title.toLowerCase() : "";
      const location = typeof studio.location === "string" ? studio.location.toLowerCase() : "";
      const category = typeof studio.category === "string" ? studio.category.toLowerCase() : "";
      const matchesSearch =
        query === "" || title.includes(query) || location.includes(query) || category.includes(query);

      // Category matching
      const matchesCategory =
        selectedCategory === "all" || studio.category === selectedCategory;

      // Price matching
      const rate = Number(studio.hourlyRate);
      const matchesPrice = !Number.isFinite(rate) || rate <= maxPrice;

      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [studios, searchTerm, selectedCategory, maxPrice]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setMaxPrice(priceLimits.max);
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    selectedCategory !== "all" ||
    maxPrice < priceLimits.max;

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-neutral-950">
      <Navbar />

      <main className="flex-1 bg-neutral-50/60 pb-24 dark:bg-neutral-950">
        {/* Page Header */}
        <div className="border-b border-neutral-200/80 bg-white py-12 lg:py-16 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="inline-block rounded-md bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wider text-amber-800 uppercase dark:bg-amber-500/20 dark:text-amber-300">
              Production Workspaces & Creative Sets
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-5xl">
              Explore Creative Studios
            </h1>
            <p className="mt-3 max-w-3xl text-base text-neutral-600 dark:text-neutral-400 sm:text-lg">
              Book photography stages, soundproof music suites, film locations, and podcast rooms by the hour directly from local creators.
            </p>
          </div>
        </div>

        {/* Filter & Search Bar Container */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
              {/* Search Input */}
              <div className="lg:col-span-6">
                <label htmlFor="search-studios" className="sr-only">
                  Search by studio title or city
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-400">
                    <Search className="h-5 w-5" />
                  </div>
                  <input
                    id="search-studios"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by title, location or city (e.g. SoHo, Austin)..."
                    className="block w-full rounded-xl border border-neutral-300 py-3.5 pl-11 pr-4 text-sm text-neutral-900 placeholder-neutral-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Price Filter Slider */}
              <div className="lg:col-span-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:px-4">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-700 mb-2">
                  <span className="flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-500" />
                    Max Hourly Rate:
                  </span>
                  <span className="text-sm font-bold text-neutral-900">
                    ${maxPrice}/hr
                  </span>
                </div>
                <input
                  id="price-range"
                  type="range"
                  min={priceLimits.min}
                  max={priceLimits.max}
                  step="5"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-neutral-200 accent-amber-500"
                  aria-label="Filter by maximum hourly price"
                />
                <div className="flex justify-between text-[11px] text-neutral-400 mt-1">
                  <span>${priceLimits.min}/hr</span>
                  <span>${priceLimits.max}/hr</span>
                </div>
              </div>

              {/* Reset Action */}
              <div className="lg:col-span-2 flex items-center justify-end">
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 py-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Filters</span>
                  </button>
                ) : (
                  <div className="text-right text-xs font-medium text-neutral-400 hidden lg:block">
                    Filtered in real-time
                  </div>
                )}
              </div>
            </div>

            {/* Category Pills */}
            <div className="border-t border-neutral-100 pt-5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">
                Filter by Category
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    selectedCategory === "all"
                      ? "bg-neutral-900 text-white shadow-sm"
                      : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  All Categories ({studios.length})
                </button>

                {studioCategories.map((cat) => {
                  const isSelected = selectedCategory === cat.name;
                  const count = studios.filter((s) => s.category === cat.name).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        isSelected
                          ? "bg-neutral-900 text-white shadow-sm"
                          : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100"
                      }`}
                    >
                      {cat.name} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="flex items-center justify-between py-6">
            <p className="text-sm font-medium text-neutral-600">
              Showing <span className="font-bold text-neutral-900">{filteredStudios.length}</span>{" "}
              {filteredStudios.length === 1 ? "studio" : "studios"} available
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-semibold text-amber-600 hover:text-amber-500 underline"
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* Studios Cards Grid / Loading / Error / Empty States */}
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
                Unable to load studios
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
          ) : filteredStudios.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStudios.map((studio) => {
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
                    className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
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
                      <h3 className="text-lg font-bold text-neutral-900 transition-colors group-hover:text-amber-600 line-clamp-1">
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

                      {/* Card Footer: Rate & Action */}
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
          ) : studios.length === 0 ? (
            /* Empty Database State */
            <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mb-4">
                <Building2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900">
                No studios have been listed yet
              </h3>
              <p className="mt-2 text-sm text-neutral-600 max-w-md mx-auto">
                Be the first host to share your creative workspace with local creators.
              </p>
              <div className="mt-6">
                <Link
                  href="/add-studio"
                  className="inline-block rounded-xl bg-neutral-900 px-6 py-3 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 transition"
                >
                  List Your Studio
                </Link>
              </div>
            </div>
          ) : (
            /* Friendly Empty Filter State */
            <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mb-4">
                <Building2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900">
                No matching creative studios found
              </h3>
              <p className="mt-2 text-sm text-neutral-600 max-w-md mx-auto">
                We couldn&apos;t find any studios matching your current filters. Try searching with different keywords or clearing your price and category filters.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-xl bg-neutral-900 px-6 py-3 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 transition"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ExploreStudiosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col bg-white dark:bg-neutral-950">
          <Navbar />
          <main className="flex flex-1 items-center justify-center py-32">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          </main>
          <Footer />
        </div>
      }
    >
      <ExploreStudiosContent />
    </Suspense>
  );
}
