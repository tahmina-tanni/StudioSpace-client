"use client";

import Link from "next/link";
import BecomeHostLink from "@/components/BecomeHostLink";
import { Building2, Send } from "lucide-react";

export default function Footer() {
  const currentYear = 2026;

  return (
    <footer className="border-t border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-900 text-white">
                <Building2 className="h-5 w-5 text-amber-400" />
              </div>
              <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Studio<span className="text-amber-600">Space</span>
              </span>
            </Link>

            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm leading-relaxed">
              The premier peer-to-peer marketplace empowering creators to discover, book, and monetize production studios, photo lofts, and sound stages worldwide.
            </p>

            {/* Social Icons including Modern X, Instagram & YouTube SVGs */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 transition hover:bg-neutral-900 hover:text-white"
                aria-label="X (formerly Twitter)"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 transition hover:bg-neutral-900 hover:text-white"
                aria-label="Instagram"
              >
                <svg className="h-4 w-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 transition hover:bg-neutral-900 hover:text-white"
                aria-label="YouTube"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-amber-600 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/studios" className="hover:text-amber-600 transition">
                  Explore Studios
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-amber-600 transition">
                  How It Works
                </Link>
              </li>
              <li>
                <BecomeHostLink className="hover:text-amber-600 transition">
                  Become a Host
                </BecomeHostLink>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 dark:text-white">
              Disciplines
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/studios?category=photo-studios" className="hover:text-amber-600 transition">
                  Photo Studios
                </Link>
              </li>
              <li>
                <Link href="/studios?category=sound-stages" className="hover:text-amber-600 transition">
                  Sound Stages
                </Link>
              </li>
              <li>
                <Link href="/studios?category=podcast-rooms" className="hover:text-amber-600 transition">
                  Podcast Rooms
                </Link>
              </li>
              <li>
                <Link href="/studios?category=music-suites" className="hover:text-amber-600 transition">
                  Music Suites
                </Link>
              </li>
              <li>
                <Link href="/studios?category=art-workshops" className="hover:text-amber-600 transition">
                  Art Workshops
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Visual Mock */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Creator Dispatch
            </h3>
            <p className="text-xs text-neutral-500">
              Get monthly highlights of newly listed studios, producer interviews, and gear guides.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs text-neutral-900 placeholder-neutral-400 focus:border-amber-500 focus:outline-none"
                  readOnly
                  value=""
                />
                <button
                  type="button"
                  className="rounded-lg bg-neutral-900 px-3 py-2 text-white hover:bg-neutral-800 transition"
                  aria-label="Subscribe"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <span className="block text-[10px] text-neutral-400">
                Visual demo only. No spam ever.
              </span>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-neutral-100 pt-8 sm:flex-row text-xs text-neutral-500">
          <p>© {currentYear} StudioSpace, Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-neutral-900 transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-neutral-900 transition">
              Terms of Service
            </Link>
            <Link href="/trust" className="hover:text-neutral-900 transition">
              Trust & Safety
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
