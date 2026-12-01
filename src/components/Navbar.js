"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Sparkles, Building2, User, LogOut, LayoutDashboard, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();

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
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200/80 bg-white/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-neutral-900 to-neutral-800 text-white shadow-md transition-transform group-hover:scale-105">
            <Building2 className="h-6 w-6 text-amber-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-neutral-900 transition-colors group-hover:text-amber-600">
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
                    ? "bg-neutral-100 font-semibold text-neutral-900"
                    : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Section */}
        <div className="hidden items-center gap-3 md:flex">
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
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-xs">
                  {session.user.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="max-w-[120px] truncate text-xs font-semibold">
                  {session.user.name || session.user.email}
                </span>
              </button>

              {/* Profile Dropdown */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-neutral-100 px-3 py-2 text-xs">
                    <p className="font-semibold text-neutral-900 truncate">
                      {session.user.name}
                    </p>
                    <p className="text-neutral-500 truncate">{session.user.email}</p>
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

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center rounded-lg p-2.5 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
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
        <div className="border-b border-neutral-200 bg-white px-4 pt-3 pb-6 md:hidden">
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
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-sm">
                      {session.user.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                    </div>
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
