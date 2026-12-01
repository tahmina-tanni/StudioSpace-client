"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Sparkles, Building2, LogOut, LayoutDashboard, Calendar, Sun, Moon } from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { useTheme } from "@/components/ThemeProvider";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const { theme, toggleTheme } = useTheme();

  const renderUserAvatar = (sizeClass) => {
    const userImage = session?.user?.image;
    const showImage = Boolean(userImage && failedAvatarUrl !== userImage);
    const fallbackInitial = session?.user?.name
      ? session.user.name.charAt(0).toUpperCase()
      : "U";

    return (
      <div
        className={`flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-lg bg-amber-500 font-bold text-white`}
      >
        {showImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={userImage}
            alt={session?.user?.name || "User avatar"}
            className="h-full w-full object-cover"
            onError={() => setFailedAvatarUrl(userImage)}
          />
        ) : (
          fallbackInitial
        )}
      </div>
    );
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Explore", href: "/studios" },
    { name: "How It Works", href: "/#how-it-works" },
    { name: "About Us", href: "/#about-us" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Logged out successfully");
      setProfileDropdownOpen(false);
      setMobileMenuOpen(false);
      router.push("/");
    } catch (err) {
      toast.error(err.message || "Failed to sign out");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200/80 bg-white/90 backdrop-blur-md transition-all dark:border-neutral-800 dark:bg-neutral-950/90">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-neutral-900 to-neutral-800 text-white shadow-md transition-transform group-hover:scale-105 dark:from-neutral-800 dark:to-neutral-700">
            <Building2 className="h-6 w-6 text-amber-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-neutral-900 transition-colors group-hover:text-amber-600 dark:text-white">
              Studio<span className="text-amber-600">Space</span>
            </span>
            <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase">
              Creative Hub
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-neutral-100 font-semibold text-neutral-900 dark:bg-neutral-800 dark:text-white"
                    : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800/60 dark:hover:text-white"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth & Theme Section */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200/80 bg-neutral-50 text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-amber-400 dark:hover:bg-neutral-800"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-neutral-100" />
          ) : session?.user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 rounded-xl border border-neutral-200/80 bg-neutral-50 py-1.5 px-3 text-sm font-semibold text-neutral-800 shadow-sm transition hover:bg-neutral-100"
                aria-expanded={profileDropdownOpen}
              >
                {renderUserAvatar("h-8 w-8 text-xs")}
                <span className="max-w-[120px] truncate text-xs font-semibold">
                  {session.user.name || session.user.email}
                </span>
              </button>

              {/* Profile Dropdown */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
                  <div className="border-b border-neutral-100 px-3 py-2 text-xs dark:border-neutral-800">
                    <p className="font-semibold text-neutral-900 truncate dark:text-white">
                      {session.user.name}
                    </p>
                    <p className="text-neutral-500 truncate dark:text-neutral-400">{session.user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 uppercase">
                      {session.user.role || "user"}
                    </span>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/my-bookings"
                      onClick={() => setProfileDropdownOpen(false)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                        isActive("/my-bookings")
                          ? "bg-neutral-100 font-semibold text-neutral-900"
                          : "text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      <Calendar className="h-4 w-4 text-neutral-500" />
                      <span>My Bookings</span>
                    </Link>
                    <Link
                      href="/my-listings"
                      onClick={() => setProfileDropdownOpen(false)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                        isActive("/my-listings")
                          ? "bg-neutral-100 font-semibold text-neutral-900"
                          : "text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      <LayoutDashboard className="h-4 w-4 text-neutral-500" />
                      <span>My Studio Listings</span>
                    </Link>
                  </div>

                  <div className="border-t border-neutral-100 pt-1">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:text-neutral-900"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 hover:shadow-md"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Join Free</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger & Theme Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-amber-400"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center rounded-lg p-2.5 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-b border-neutral-200 bg-white px-4 pt-3 pb-6 md:hidden dark:border-neutral-800 dark:bg-neutral-950">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-lg px-4 py-3 text-base font-medium ${
                    active
                      ? "bg-neutral-100 font-semibold text-neutral-900"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="mt-5 space-y-2.5 border-t border-neutral-100 pt-5">
            {isPending ? (
              <div className="h-10 w-full animate-pulse rounded-xl bg-neutral-100" />
            ) : session?.user ? (
              <div className="space-y-2">
                <div className="rounded-xl bg-neutral-50 p-3">
                  <div className="flex items-center gap-3">
                    {renderUserAvatar("h-10 w-10 text-sm")}
                    <div className="truncate">
                      <p className="text-sm font-semibold text-neutral-900 truncate">
                        {session.user.name}
                      </p>
                      <p className="text-xs text-neutral-500 truncate">{session.user.email}</p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/my-bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive("/my-bookings")
                      ? "bg-neutral-100 text-neutral-900"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  <Calendar className="h-4 w-4 text-neutral-500" />
                  <span>My Bookings</span>
                </Link>

                <Link
                  href="/my-listings"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive("/my-listings")
                      ? "bg-neutral-100 text-neutral-900"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4 text-neutral-500" />
                  <span>My Studio Listings</span>
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-center text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full rounded-xl border border-neutral-300 py-2.5 text-center text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 py-3 text-center text-sm font-semibold text-white shadow-sm hover:bg-neutral-800"
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>Join Free / Sign Up</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
