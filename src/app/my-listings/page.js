"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Plus,
  MapPin,
  Star,
  Eye,
  Edit3,
  Trash2,
  AlertTriangle,
  AlertCircle,
  X,
  Info,
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSession } from "@/lib/auth-client";

const FALLBACK_STUDIO_IMAGE =
  "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200&auto=format&fit=crop";

export default function MyListingsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [listings, setListings] = useState([]);
  const [hostBookings, setHostBookings] = useState([]);
  const [confirmingBookingId, setConfirmingBookingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const abortControllerRef = useRef(null);

  // 1. Client-Side Authentication Guard
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?callbackUrl=%2Fmy-listings");
    }
  }, [isPending, session, router]);

  const fetchListings = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBaseUrl}/api/studios/my-listings`, {
        cache: "no-store",
        credentials: "include",
        signal: controller.signal
      });

      if (response.status === 401) {
        toast.error("Your session has expired. Please sign in again.");
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to load your listings (HTTP ${response.status}).`);
      }

      const json = await response.json();

      if (!json || json.success !== true || !Array.isArray(json.data)) {
        throw new Error("Received an unexpected response format from the server.");
      }

      setListings(json.data);

      // Also fetch incoming bookings for studios owned by this host
      try {
        const bookingsRes = await fetch(`${apiBaseUrl}/api/bookings/host-bookings`, {
          cache: "no-store",
          credentials: "include",
          signal: controller.signal
        });
        if (bookingsRes.ok) {
          const bookingsJson = await bookingsRes.json().catch(() => null);
          if (bookingsJson?.success && Array.isArray(bookingsJson.data)) {
            setHostBookings(bookingsJson.data);
          }
        }
      } catch {
        // Non-fatal if host bookings fail to load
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
  }, [router]);

  useEffect(() => {
    if (isPending || !session?.user) {
      return;
    }

    Promise.resolve().then(() => {
      fetchListings();
    });

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [isPending, session, fetchListings]);

  // 2. Modal Handlers
  const handleOpenDeleteModal = (studio) => {
    if (isDeleting) return;
    setDeleteTarget(studio);
  };

  const handleCloseDeleteModal = useCallback(() => {
    if (isDeleting) return;
    setDeleteTarget(null);
  }, [isDeleting]);

  const handleConfirmHostBooking = async (booking) => {
    if (!booking?._id || confirmingBookingId || booking.status !== "Pending") return;
    setConfirmingBookingId(booking._id);

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBaseUrl}/api/bookings/${booking._id}/confirm`, {
        method: "PATCH",
        credentials: "include"
      });
      const json = await response.json().catch(() => null);

      if (response.ok && json?.success) {
        const updated = json.data;
        setHostBookings((prev) =>
          prev.map((item) =>
            item._id === booking._id
              ? updated && typeof updated === "object"
                ? updated
                : { ...item, status: "Confirmed" }
              : item
          )
        );
        toast.success(json?.message || "Booking confirmed.");
        return;
      }

      if (response.status === 401) {
        toast.error("Your session has expired. Please sign in again.");
        router.push("/login?callbackUrl=%2Fmy-listings");
        return;
      }

      toast.error(json?.message || "Unable to confirm this booking.");
    } catch {
      toast.error("Network error while confirming booking.");
    } finally {
      setConfirmingBookingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBaseUrl}/api/studios/${deleteTarget._id}`, {
        method: "DELETE",
        credentials: "include"
      });

      let json = null;
      try {
        json = await response.json();
      } catch {
        json = null;
      }

      if (response.ok && json?.success === true) {
        const deletedTitle = deleteTarget.title;
        const deletedId = deleteTarget._id;
        setListings((prev) => prev.filter((item) => item._id !== deletedId));
        setDeleteTarget(null);
        toast.success(json?.message || `"${deletedTitle}" was removed from your listings.`);
        return;
      }

      if (response.status === 400) {
        toast.error(json?.message || "Invalid studio ID.");
        return;
      }

      if (response.status === 401) {
        toast.error(json?.message || "Your session has expired. Please sign in again.");
        setDeleteTarget(null);
        router.push("/login");
        return;
      }

      if (response.status === 403) {
        toast.error(json?.message || "You are not authorized to delete this studio listing.");
        return;
      }

      if (response.status === 404) {
        toast.error(json?.message || "This studio listing no longer exists.");
        setListings((prev) => prev.filter((item) => item._id !== deleteTarget._id));
        setDeleteTarget(null);
        return;
      }

      toast.error(json?.message || "Unable to delete studio listing. Please try again.");
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Keyboard navigation for Modal (Escape key closes)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && deleteTarget && !isDeleting) {
        handleCloseDeleteModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTarget, isDeleting, handleCloseDeleteModal]);

  // Loading state while verifying session
  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
            <p className="text-sm font-medium text-neutral-600">
              Loading your studio listings...
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Redirecting state if unauthenticated
  if (!session?.user) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3 text-center">
            <Info className="h-8 w-8 text-amber-600" />
            <h2 className="text-lg font-bold text-neutral-900">Sign In Required</h2>
            <p className="text-sm text-neutral-500 max-w-sm">
              Please sign in to view and manage your creative studios. Redirecting...
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const authenticatedUser = session.user;

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50/60">
      <Navbar />

      <main className="flex-1 pb-24 pt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200/80 pb-6 mb-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
                  Host Management
                </span>
                <span className="text-xs text-neutral-500">
                  Signed in as <strong className="text-neutral-800">{authenticatedUser.name || authenticatedUser.email}</strong>
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                My Studio Listings
              </h1>
              <p className="mt-1 text-sm text-neutral-600">
                Manage, review, and organize the creative workspaces you host on StudioSpace.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white border border-neutral-200/80 px-4 py-2 text-xs font-bold text-neutral-700 shadow-xs">
                {listings.length} {listings.length === 1 ? "Studio" : "Studios"} Total
              </span>
              <Link
                href="/add-studio"
                className="flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4 text-amber-400" />
                <span>Add New Studio</span>
              </Link>
            </div>
          </div>

          {/* Listings Content */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs animate-pulse"
                >
                  <div className="aspect-[16/10] w-full bg-neutral-200" />
                  <div className="flex flex-1 flex-col p-5 space-y-4">
                    <div className="flex justify-between">
                      <div className="h-3 w-1/2 rounded bg-neutral-200" />
                      <div className="h-3 w-12 rounded bg-neutral-200" />
                    </div>
                    <div className="h-5 w-3/4 rounded bg-neutral-200" />
                    <div className="flex justify-between border-t border-neutral-100 pt-3">
                      <div className="h-6 w-20 rounded bg-neutral-200" />
                      <div className="h-5 w-24 rounded bg-neutral-100" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3">
                      <div className="h-8 rounded-lg bg-neutral-100" />
                      <div className="h-8 rounded-lg bg-neutral-100" />
                      <div className="h-8 rounded-lg bg-neutral-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-white p-12 text-center shadow-xs max-w-2xl mx-auto my-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-neutral-900">
                Unable to Load Your Listings
              </h2>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed max-w-md mx-auto">
                {error}
              </p>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setIsLoading(true);
                    fetchListings();
                  }}
                  className="rounded-xl bg-neutral-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : listings.length === 0 ? (
            /* Friendly Empty State */
            <div className="rounded-3xl border border-neutral-200/80 bg-white p-12 text-center shadow-xs max-w-2xl mx-auto my-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Building2 className="h-8 w-8" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-neutral-900">
                No Studio Listings Found
              </h2>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed max-w-md mx-auto">
                You haven&apos;t listed any creative workspaces under your account ({authenticatedUser.name || authenticatedUser.email}) yet. Share your daylight loft, podcast room, or sound stage with our creator community.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/add-studio"
                  className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Add Your First Studio</span>
                </Link>
                <Link
                  href="/studios"
                  className="w-full sm:w-auto rounded-xl border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
                >
                  Explore Other Spaces
                </Link>
              </div>
            </div>
          ) : (
            /* Responsive Listings Grid */
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {listings.map((studio) => {
                const rating = typeof studio.rating === "number" ? studio.rating : 0;
                const reviewsCount =
                  typeof studio.reviewsCount === "number" ? studio.reviewsCount : 0;
                const hourlyRate = Number.isFinite(Number(studio.hourlyRate))
                  ? Number(studio.hourlyRate)
                  : 0;

                return (
                  <article
                    key={studio._id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs transition hover:shadow-md"
                  >
                    {/* Thumbnail Image */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={studio.imageUrl || FALLBACK_STUDIO_IMAGE}
                        alt={studio.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="rounded-full bg-neutral-900/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                          {studio.category}
                        </span>
                      </div>
                      {studio.badge && (
                        <div className="absolute top-3 right-3">
                          <span className="rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
                            {studio.badge}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Body Info */}
                    <div className="flex flex-1 flex-col p-5">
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

                      <h2 className="text-base font-bold text-neutral-900 line-clamp-1 hover:text-amber-600 transition">
                        <Link href={`/studios/${studio._id}`}>{studio.title}</Link>
                      </h2>

                      <div className="mt-3 flex items-baseline justify-between border-t border-neutral-100 pt-3">
                        <div>
                          <span className="text-lg font-extrabold text-neutral-900">${hourlyRate}</span>
                          <span className="text-xs text-neutral-500"> / hour</span>
                        </div>
                        <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          Active Listing
                        </span>
                      </div>

                      {/* Actions Toolbar: View, Edit, Delete */}
                      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3">
                        <Link
                          href={`/studios/${studio._id}`}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
                        >
                          <Eye className="h-3.5 w-3.5 text-neutral-500" />
                          <span>View</span>
                        </Link>

                        <Link
                          href={`/studios/edit/${studio._id}`}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
                        >
                          <Edit3 className="h-3.5 w-3.5 text-neutral-500" />
                          <span>Edit</span>
                        </Link>

                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleOpenDeleteModal(studio)}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50/50 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 hover:border-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Incoming Host Booking Requests */}
          {!isLoading && !error && (
            <section className="mt-14 border-t border-neutral-200/80 pt-10 dark:border-neutral-800">
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
                    Incoming Booking Requests
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    Review and confirm pending reservations for your hosted studios.
                  </p>
                </div>
                <span className="inline-flex w-fit rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-xs font-bold text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                  {hostBookings.length} {hostBookings.length === 1 ? "Request" : "Requests"}
                </span>
              </div>

              {hostBookings.length === 0 ? (
                <div className="rounded-2xl border border-neutral-200/80 bg-white p-8 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                  No booking requests received for your studios yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {hostBookings.map((booking) => {
                    const status = booking.status || "Pending";
                    const isConfirming = confirmingBookingId === booking._id;
                    return (
                      <article
                        key={booking._id}
                        className="flex flex-col justify-between rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                status === "Confirmed"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : status === "Cancelled"
                                    ? "bg-neutral-100 text-neutral-600"
                                    : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {status}
                            </span>
                            <span className="text-sm font-extrabold text-neutral-900 dark:text-white">
                              ${Number(booking.totalAmount || 0).toFixed(2)}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-base font-bold text-neutral-900 dark:text-white line-clamp-1">
                              {booking.studioTitle || "Studio"}
                            </h3>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                              Guest: {booking.guestName || booking.guestEmail || "Guest"}
                            </p>
                          </div>

                          <div className="space-y-1 text-xs text-neutral-600 dark:text-neutral-400">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                              <span>
                                {booking.startTime ? new Date(booking.startTime).toLocaleString() : "N/A"}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-neutral-400" />
                              <span>{booking.durationHours} hrs</span>
                            </div>
                          </div>
                        </div>

                        {status === "Pending" && (
                          <button
                            type="button"
                            disabled={Boolean(confirmingBookingId)}
                            onClick={() => handleConfirmHostBooking(booking)}
                            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>{isConfirming ? "Confirming..." : "Confirm Booking"}</span>
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Custom Accessible Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          onClick={handleCloseDeleteModal}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 shadow-2xl transition-all sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleCloseDeleteModal}
              className="absolute top-5 right-5 rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 id="modal-title" className="text-lg font-bold text-neutral-900">
                  Delete Studio Listing
                </h3>
                <p className="text-xs text-neutral-500">
                  Confirmation required
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-sm text-neutral-600 leading-relaxed">
                Are you sure you want to delete <strong className="text-neutral-900">&quot;{deleteTarget.title}&quot;</strong>?
              </p>
              <p className="text-xs text-neutral-400">
                This will remove the studio from your current active session listings. This action cannot be undone.
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleCloseDeleteModal}
                className="w-full sm:w-auto rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="w-full sm:w-auto rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete Listing"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
