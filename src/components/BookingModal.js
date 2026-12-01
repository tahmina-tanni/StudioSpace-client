"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Calendar,
  Clock,
  Info,
  DollarSign,
  AlertCircle,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Converts a local date string ("YYYY-MM-DD") and local time string ("HH:mm")
 * into a UTC ISO 8601 string (e.g. "2026-12-01T08:00:00.000Z").
 *
 * Strategy:
 *  - Construct a Date from local components (browser local timezone).
 *  - Verify the constructed Date round-trips to the same Y/M/D/H/m to catch
 *    nonexistent local times (e.g. the skipped hour in a DST spring-forward).
 *  - Return toISOString() which is always UTC with "Z" suffix — accepted by
 *    the backend STRICT_ISO_8601_REGEX.
 *
 * @param {string} dateStr  "YYYY-MM-DD"
 * @param {string} timeStr  "HH:mm"
 * @returns {{ iso: string } | { error: string }}
 */
function localToIso(dateStr, timeStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);

  if (
    !Number.isFinite(year) || !Number.isFinite(month) ||
    !Number.isFinite(day) || !Number.isFinite(hour) || !Number.isFinite(minute)
  ) {
    return { error: "Invalid date or time components." };
  }

  // Construct Date using local components (months are 0-indexed in JS)
  const d = new Date(year, month - 1, day, hour, minute, 0, 0);

  if (isNaN(d.getTime())) {
    return { error: "Invalid date or time." };
  }

  // Round-trip check: catches nonexistent local times during DST spring-forward.
  // e.g. if user picks 02:30 on a night where clocks jump from 02:00 to 03:00,
  // JavaScript normalises it forward — the round-trip will return 03:30, not 02:30.
  if (
    d.getFullYear() !== year ||
    d.getMonth() + 1 !== month ||
    d.getDate() !== day ||
    d.getHours() !== hour ||
    d.getMinutes() !== minute
  ) {
    return {
      error:
        "The selected time does not exist in your local timezone (e.g. a DST transition gap). Please choose a different time."
    };
  }

  return { iso: d.toISOString() };
}

/**
 * BookingModal component for StudioSpace.
 * Submits a real booking to POST /api/bookings on valid form submission.
 */
export default function BookingModal({ isOpen, onClose, studio }) {
  const router = useRouter();

  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Compute today's date string once on client mount via lazy useState initializer.
  // Returning "" on SSR prevents Next.js prerender crash.
  const [todayStr] = useState(() => {
    if (typeof window === "undefined") return "";
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });

  // Reset form on close (but not mid-submission)
  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    setBookingDate("");
    setStartTime("");
    setEndTime("");
    setNotes("");
    setFormError("");
    onClose();
  }, [onClose, isSubmitting]);

  // Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Hourly rate resolution — StudioDetailsClient uses pricePerHour;
  // BookingModal also accepts hourlyRate as fallback for display only.
  const hourlyRate = useMemo(() => {
    const rate = studio?.pricePerHour ?? studio?.hourlyRate ?? 0;
    return Number(rate) || 0;
  }, [studio]);

  // Live client-side calculation for display only.
  // Authoritative price is always computed server-side from studio.hourlyRate.
  const calculation = useMemo(() => {
    if (!bookingDate || !startTime || !endTime) {
      return {
        isValid: false,
        durationHours: 0,
        estimatedTotal: 0,
        error: "Please select a date, start time, and end time."
      };
    }

    const startResult = localToIso(bookingDate, startTime);
    const endResult = localToIso(bookingDate, endTime);

    if (startResult.error) {
      return { isValid: false, durationHours: 0, estimatedTotal: 0, error: startResult.error };
    }
    if (endResult.error) {
      return { isValid: false, durationHours: 0, estimatedTotal: 0, error: endResult.error };
    }

    const startMs = new Date(startResult.iso).getTime();
    const endMs = new Date(endResult.iso).getTime();

    const now = new Date();
    if (startMs <= now.getTime()) {
      return {
        isValid: false,
        durationHours: 0,
        estimatedTotal: 0,
        error: "Booking start time must be in the future."
      };
    }

    const diffMs = endMs - startMs;
    if (diffMs <= 0) {
      return {
        isValid: false,
        durationHours: 0,
        estimatedTotal: 0,
        error: "End time must be later than start time."
      };
    }

    const durationHours = Math.round((diffMs / 3600000) * 100) / 100;
    const estimatedTotal = Math.round(hourlyRate * durationHours * 100) / 100;

    return { isValid: true, durationHours, estimatedTotal, error: null };
  }, [bookingDate, startTime, endTime, hourlyRate]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (isSubmitting) return; // Prevent duplicate submission

    if (!bookingDate || !startTime || !endTime) {
      setFormError("All date and time fields are required.");
      return;
    }

    if (!calculation.isValid) {
      setFormError(calculation.error || "Please correct the booking schedule.");
      return;
    }

    // Build ISO timestamps from local components
    const startResult = localToIso(bookingDate, startTime);
    const endResult = localToIso(bookingDate, endTime);

    if (startResult.error) {
      setFormError(startResult.error);
      return;
    }
    if (endResult.error) {
      setFormError(endResult.error);
      return;
    }

    const studioId = studio?._id?.toString() ?? studio?.id?.toString();
    if (!studioId) {
      setFormError("Studio ID is missing. Please reload the page and try again.");
      return;
    }

    // Build request body — only allowed fields
    const payload = {
      studioId,
      startTime: startResult.iso,
      endTime: endResult.iso,
      ...(notes.trim() ? { notes: notes.trim() } : {})
    };

    setIsSubmitting(true);
    setFormError("");

    try {
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });

      const json = await res.json().catch(() => null);

      if (res.status === 201 && json?.success) {
        const booking = json.data;
        toast.success("Booking request submitted!", {
          description: `${booking.studioTitle} · ${booking.durationHours}h · $${booking.totalAmount} · Status: ${booking.status} (Pending host confirmation)`
        });
        // Reset state before navigating
        setBookingDate("");
        setStartTime("");
        setEndTime("");
        setNotes("");
        setFormError("");
        onClose();
        router.push("/my-bookings");
        return;
      }

      // Error responses
      if (res.status === 400) {
        const detail = json?.errors
          ? Object.values(json.errors).join(" ")
          : json?.message || "The booking details are invalid. Please check your input.";
        setFormError(detail);
        return;
      }

      if (res.status === 401) {
        toast.error("Session expired. Please log in again.");
        onClose();
        router.push("/login");
        return;
      }

      if (res.status === 404) {
        setFormError("This studio is no longer available. Please go back and choose another.");
        return;
      }

      if (res.status === 409) {
        setFormError(
          "This time slot conflicts with an existing confirmed booking. Please choose a different date or time."
        );
        return;
      }

      // Generic fallback
      setFormError(
        json?.message || "An unexpected error occurred. Please try again or contact support."
      );
    } catch {
      setFormError(
        "Could not reach the server. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    bookingDate,
    startTime,
    endTime,
    notes,
    calculation,
    studio,
    onClose,
    router
  ]);

  if (!isOpen || !studio) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl transition-all max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 sm:px-8">
          <div>
            <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 uppercase tracking-wider">
              Reserve Space
            </span>
            <h2
              id="booking-modal-title"
              className="mt-1 text-xl font-bold tracking-tight text-neutral-900"
            >
              Book {studio.title}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Rate: <span className="font-semibold text-neutral-800">${hourlyRate}</span> / hour
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Close booking modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 sm:px-8 space-y-5 flex-1">
          {formError && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-red-50 p-3.5 border border-red-200/80 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Date Picker */}
          <div>
            <label
              htmlFor="bookingDate"
              className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5"
            >
              Booking Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                id="bookingDate"
                min={todayStr}
                value={bookingDate}
                onChange={(e) => {
                  setBookingDate(e.target.value);
                  setFormError("");
                }}
                required
                disabled={isSubmitting}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 px-3.5 py-2.5 text-sm font-medium text-neutral-900 shadow-2xs transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Time Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="startTime"
                className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5"
              >
                Start Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                id="startTime"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setFormError("");
                }}
                required
                disabled={isSubmitting}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 px-3.5 py-2.5 text-sm font-medium text-neutral-900 shadow-2xs transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label
                htmlFor="endTime"
                className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5"
              >
                End Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                id="endTime"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setFormError("");
                }}
                required
                disabled={isSubmitting}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 px-3.5 py-2.5 text-sm font-medium text-neutral-900 shadow-2xs transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label
              htmlFor="bookingNotes"
              className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5"
            >
              Session Notes <span className="text-neutral-400 font-normal">(Optional)</span>
            </label>
            <textarea
              id="bookingNotes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isSubmitting}
              placeholder="Tell the host about your planned project, gear requirements, or team size..."
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 px-3.5 py-2.5 text-sm font-normal text-neutral-900 shadow-2xs transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 placeholder:text-neutral-400 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Live Duration and Cost Summary */}
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-neutral-600">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-amber-600" />
                Estimated Duration
              </span>
              <span className="font-bold text-neutral-900">
                {calculation.isValid ? `${calculation.durationHours} hrs` : "—"}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-600 border-t border-amber-200/60 pt-2.5">
              <span className="flex items-center gap-1.5 font-medium">
                <DollarSign className="h-4 w-4 text-amber-600" />
                Hourly Rate
              </span>
              <span className="font-medium text-neutral-700">
                ${hourlyRate} / hr
              </span>
            </div>

            <div className="flex items-center justify-between text-sm font-extrabold text-neutral-900 border-t border-amber-200/60 pt-2.5">
              <span>Estimated Total</span>
              <span className="text-lg text-amber-700">
                {calculation.isValid ? `$${calculation.estimatedTotal.toFixed(2)}` : "—"}
              </span>
            </div>

            {!calculation.isValid && calculation.error && bookingDate && startTime && endTime && (
              <p className="text-[11px] text-amber-800 font-medium pt-1">
                ⚠️ {calculation.error}
              </p>
            )}

            {calculation.isValid && (
              <p className="text-[10px] text-neutral-400 pt-0.5">
                Final amount is calculated by the host from the studio&apos;s rate.
              </p>
            )}
          </div>

          {/* Policy Notice */}
          <div className="flex items-start gap-2 text-[11px] text-neutral-500 leading-relaxed">
            <Info className="h-3.5 w-3.5 text-neutral-400 shrink-0 mt-0.5" />
            <span>
              Bookings are initially placed in Pending status. Host equipment verification is completed prior to final confirmation.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!calculation.isValid || isSubmitting}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-xs transition active:scale-[0.98] ${
                calculation.isValid && !isSubmitting
                  ? "bg-neutral-900 hover:bg-neutral-800 cursor-pointer"
                  : "bg-neutral-300 cursor-not-allowed opacity-70"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Booking...</span>
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4 text-amber-400" />
                  <span>Confirm Booking</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
