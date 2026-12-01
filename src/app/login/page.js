"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Building2, ArrowRight, Lock } from "lucide-react";
import { signIn, handleOAuthErrorFromParams } from "@/lib/auth-client";

function getSafeCallbackUrl(rawUrl) {
  if (typeof rawUrl === "string" && rawUrl.startsWith("/") && !rawUrl.startsWith("//")) {
    return rawUrl;
  }
  return "/";
}

function LoginFormContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const handledOAuthErrorRef = useRef(null);

  useEffect(() => {
    handleOAuthErrorFromParams({
      searchParams,
      pathname,
      router,
      handledRef: handledOAuthErrorRef,
      notify: toast
    });
  }, [searchParams, pathname, router]);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      toast.error("Please enter both email and password.");
      return;
    }

    setLoading(true);

    try {
      const result = await signIn.email({
        email: formData.email.trim(),
        password: formData.password
      });

      if (result.error) {
        toast.error(result.error.message || "Invalid email or password. Please try again.");
        return;
      }

      toast.success("Welcome back to StudioSpace!");
      router.push(safeCallbackUrl);
    } catch (err) {
      toast.error(err.message || "Failed to sign in. Please verify your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading || loading) return;
    setGoogleLoading(true);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const fullCallbackUrl = origin ? `${origin}${safeCallbackUrl}` : safeCallbackUrl;
      const loginQuery =
        safeCallbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(safeCallbackUrl)}` : "";
      const errorCallbackUrl = origin ? `${origin}/login${loginQuery}` : `/login${loginQuery}`;
      const result = await signIn.social({
        provider: "google",
        callbackURL: fullCallbackUrl,
        errorCallbackURL: errorCallbackUrl
      });
      if (result?.error) {
        toast.error(
          result.error.message ||
            "Google OAuth is not configured on the server yet. Please sign in with email and password."
        );
      }
    } catch (err) {
      toast.error(
        err?.message ||
          "Google OAuth is unavailable. Please ensure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are configured."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-neutral-50 px-4 py-12 sm:px-6 lg:px-8 dark:bg-neutral-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand Header */}
        <Link href="/" className="flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-md">
            <Building2 className="h-6 w-6 text-amber-400" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-neutral-900">
            Studio<span className="text-amber-600">Space</span>
          </span>
        </Link>
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-neutral-900">
          Log in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-neutral-600">
          Don&apos;t have an account yet?{" "}
          <Link
            href="/register"
            className="font-semibold text-amber-600 hover:text-amber-500 transition"
          >
            Join StudioSpace free
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-8 shadow-sm sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Address */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
              >
                Email Address
              </label>
              <div className="mt-1.5">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="creator@example.com"
                  className="block w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder-neutral-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
                >
                  Password
                </label>
                {/* Visual Placeholder Only */}
                <button
                  type="button"
                  onClick={() => toast.info("Password reset feature will be available soon.")}
                  className="text-xs font-medium text-amber-600 hover:text-amber-500"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="block w-full rounded-xl border border-neutral-300 px-4 py-3 pr-10 text-sm text-neutral-900 placeholder-neutral-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400 hover:text-neutral-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 py-3.5 px-4 text-sm font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span>Logging in...</span>
                ) : (
                  <>
                    <Lock className="h-4 w-4 text-amber-400" />
                    <span>Log In</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Google Social Sign-In */}
          <div className="mt-6 border-t border-neutral-100 pt-6">
            <button
              type="button"
              disabled={googleLoading || loading}
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-neutral-300 bg-white py-3 px-4 text-xs font-semibold text-neutral-700 shadow-sm transition hover:bg-neutral-50 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-neutral-50">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
