"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  DollarSign,
  ExternalLink,
  AlertCircle,
  AlertTriangle,
  X,
  Info,
  Sparkles,
  FileText
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSession } from "@/lib/auth-client";

const STATUS_BADGE_STYLES = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Completed: "bg-blue-50 text-blue-800 border-blue-200",
  Cancelled: "bg-neutral-100 text-neutral-600 border-neutral-200"
};

function formatDateTime(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function formatDateOnly(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

export default function MyBookingsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const abortControllerRef = useRef(null);

  // Redirect unauthenticated users to /login
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?callbackUrl=%2Fmy-bookings");
    }
  }, [isPending, session, router]);

  const fetchBookings = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBaseUrl}/api/bookings/my-bookings`, {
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
        throw new Error(`Failed to load your bookings (HTTP ${response.status}).`);
      }

      const json = await response.json();

      if (!json || json.success !== true || !Array.isArray(json.data)) {
        throw new Error("Received an unexpected response format from the server.");
      }

      setBookings(json.data);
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
      fetchBookings();
    });

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [isPending, session, fetchBookings]);

  const handleOpenCancelModal = (booking) => {
    if (isCancelling || booking?.status !== "Pending") return;
    setCancelTarget(booking);
  };

  const handleCloseCancelModal = useCallback(() => {
    if (isCancelling) return;
    setCancelTarget(null);
  }, [isCancelling]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget || isCancelling || cancelTarget.status !== "Pending") {
      return;
    }

    setIsCancelling(true);

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBaseUrl}/api/bookings/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        credentials: "include"
      });

      let json = null;
      try {
        json = await response.json();
      } catch {
        json = null;
      }

      if (response.ok && json?.success === true) {
        const updatedBooking = json.data;
        const targetId = cancelTarget._id;

        setBookings((prev) =>
          prev.map((item) =>
            item._id === targetId
              ? updatedBooking && typeof updatedBooking === "object"
                ? updatedBooking
                : { ...item, status: "Cancelled" }
              : item
          )
        );
        setCancelTarget(null);
        toast.success(json?.message || "Booking has been cancelled successfully.");
        return;
      }

      if (response.status === 400) {
        toast.error(json?.message || "This booking cannot be cancelled.");
        return;
      }

      if (response.status === 401) {
        toast.error(json?.message || "Your session has expired. Please sign in again.");
        setCancelTarget(null);
        router.push("/login");
        return;
      }

      if (response.status === 403) {
        toast.error(json?.message || "You are not authorized to cancel this booking.");
        return;
      }

      if (response.status === 404) {
        toast.error(json?.message || "This booking no longer exists.");
        setCancelTarget(null);
        return;
      }

      toast.error(json?.message || "Unable to cancel booking. Please try again.");
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setIsCancelling(false);
    }
  };

  // Escape key closes modal when not cancelling
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && cancelTarget && !isCancelling) {
        handleCloseCancelModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cancelTarget, isCancelling, handleCloseCancelModal]);

  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
            <p className="text-sm font-medium text-neutral-600">
              Loading your bookings...
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3 text-center">
            <Info className="h-8 w-8 text-amber-600" />
            <h2 className="text-lg font-bold text-neutral-900">Sign In Required</h2>
            <p className="text-sm text-neutral-500 max-w-sm">
              Please sign in to view and manage your studio bookings. Redirecting...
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
                  Guest Bookings
                </span>
                <span className="text-xs text-neutral-500">
                  Signed in as{" "}
                  <strong className="text-neutral-800">
                    {authenticatedUser.name || authenticatedUser.email}
                  </strong>
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                My Bookings
              </h1>
              <p className="mt-1 text-sm text-neutral-600">
                Track your upcoming studio sessions, durations, and booking statuses.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white border border-neutral-200/80 px-4 py-2 text-xs font-bold text-neutral-700 shadow-xs">
                {bookings.length} {bookings.length === 1 ? "Booking" : "Bookings"} Total
              </span>
              <Link
                href="/studios"
                className="flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800 active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Explore Studios</span>
              </Link>
            </div>
          </div>

          {/* Bookings Content */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs animate-pulse space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-20 rounded-full bg-neutral-200" />
                    <div className="h-4 w-24 rounded bg-neutral-100" />
                  </div>
                  <div className="h-5 w-3/4 rounded bg-neutral-200" />
                  <div className="space-y-2 border-t border-neutral-100 pt-4">
                    <div className="h-4 w-full rounded bg-neutral-100" />
                    <div className="h-4 w-5/6 rounded bg-neutral-100" />
                    <div className="h-4 w-1/2 rounded bg-neutral-100" />
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-4">
                    <div className="h-6 w-20 rounded bg-neutral-200" />
                    <div className="h-8 w-24 rounded-lg bg-neutral-200" />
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
                Unable to Load Your Bookings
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
                    fetchBookings();
                  }}
                  className="rounded-xl bg-neutral-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-3xl border border-neutral-200/80 bg-white p-12 text-center shadow-xs max-w-2xl mx-auto my-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Calendar className="h-8 w-8" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-neutral-900">
                No Bookings Yet
              </h2>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed max-w-md mx-auto">
                You haven&apos;t booked any creative studios yet. Browse our curated spaces to reserve your next production session.
              </p>
              <div className="mt-8">
                <Link
                  href="/studios"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Explore Studios</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {bookings.map((booking) => {
                const status = booking.status || "Pending";
                const badgeStyle =
                  STATUS_BADGE_STYLES[status] ||
                  "bg-neutral-100 text-neutral-700 border-neutral-200";
                const durationHours = Number.isFinite(Number(booking.durationHours))
                  ? Number(booking.durationHours)
                  : 0;
                const totalAmount = Number.isFinite(Number(booking.totalAmount))
                  ? Number(booking.totalAmount)
                  : 0;

                return (
                  <article
                    key={booking._id}
                    className="flex flex-col justify-between rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs transition hover:shadow-md"
                  >
                    <div>
                      {/* Status & Created Date */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeStyle}`}
                        >
                          {status}
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          Booked {formatDateOnly(booking.createdAt)}
                        </span>
                      </div>

                      {/* Studio Title */}
                      <h2 className="text-lg font-bold text-neutral-900 line-clamp-1">
                        {booking.studioId ? (
                          <Link
                            href={`/studios/${booking.studioId}`}
                            className="hover:text-amber-600 transition"
                          >
                            {booking.studioTitle || "Creative Studio"}
                          </Link>
                        ) : (
                          booking.studioTitle || "Creative Studio"
                        )}
                      </h2>

                      {/* Schedule & Duration */}
                      <div className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-xs text-neutral-600">
                        <div className="flex items-start gap-2">
                          <Calendar className="h-3.5 w-3.5 text-neutral-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-neutral-700">Start: </span>
                            <span>{formatDateTime(booking.startTime)}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar className="h-3.5 w-3.5 text-neutral-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-neutral-700">End: </span>
                            <span>{formatDateTime(booking.endTime)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                          <span>
                            <strong className="text-neutral-700">{durationHours}</strong>{" "}
                            {durationHours === 1 ? "hour" : "hours"}
                          </span>
                        </div>
                      </div>

                      {/* Optional Notes */}
                      {booking.notes && (
                        <div className="mt-3 flex items-start gap-2 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-600">
                          <FileText className="h-3.5 w-3.5 text-neutral-400 shrink-0 mt-0.5" />
                          <p className="line-clamp-2">{booking.notes}</p>
                        </div>
                      )}
                    </div>

                    {/* Footer: Total & Actions */}
                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-neutral-400" />
                        <span className="text-lg font-extrabold text-neutral-900">
                          {totalAmount.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {booking.studioId && (
                          <Link
                            href={`/studios/${booking.studioId}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
                          >
                            <span>Studio</span>
                            <ExternalLink className="h-3 w-3 text-neutral-400" />
                          </Link>
                        )}

                        {status === "Pending" && (
                          <button
                            type="button"
                            disabled={isCancelling}
                            onClick={() => handleOpenCancelModal(booking)}
                            className="rounded-lg border border-red-200 bg-red-50/60 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 hover:border-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          onClick={handleCloseCancelModal}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 shadow-2xl transition-all sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              disabled={isCancelling}
              onClick={handleCloseCancelModal}
              className="absolute top-5 right-5 rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 id="cancel-modal-title" className="text-lg font-bold text-neutral-900">
                  Cancel Booking
                </h3>
                <p className="text-xs text-neutral-500">
                  Confirmation required
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-sm text-neutral-600 leading-relaxed">
                Are you sure you want to cancel your booking for{" "}
                <strong className="text-neutral-900">
                  &quot;{cancelTarget.studioTitle || "this studio"}&quot;
                </strong>
                ?
              </p>
              <p className="text-xs text-neutral-400">
                This action cannot be undone. Only Pending bookings can be cancelled.
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleCloseCancelModal}
                className="w-full sm:w-auto rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="w-full sm:w-auto rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCancelling ? "Cancelling..." : "Yes, Cancel Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
