# StudioSpace

Peer-to-peer creative workspace and production studio sharing platform where creators can discover, filter, and book photography lofts, sound stages, podcast rooms, music suites, and art workshops, while studio hosts list and manage their spaces.

- **Live Frontend:** https://studiospace-client-sable.vercel.app
- **Live Backend API:** https://studiospace-server-two-sigma.vercel.app
- **Backend Repository:** https://github.com/tahmina-tanni/StudioSpace-server

---

## Core Features

- **Interactive Home Showcase:** 3-slide hero showcase, 5 studio discipline category cards with preselected `/studios?category=...` filtering, dynamically fetched Featured Studios (`?limit=6` from MongoDB), 4-step How Booking Works flow, and Host Guarantee section.
- **Explore Studios Directory:** Real-time keyword search (title, location, category), category pill filtering, dynamic hourly-rate price slider, loading skeletons, and friendly empty states.
- **Studio Details & Multi-Image Gallery:** Interactive gallery carousel, specifications grid, amenities list, host profile, and reservation modal.
- **Authentication & Session Protection:** Better Auth email/password login and registration (with optional Photo URL, password strength checklist, and intended-route `callbackUrl` redirect), Google OAuth integration hook, HTTPOnly JWT cookie sessions, and Sonner toast feedback.
- **Host Studio CRUD & Booking Confirmation:** Protected `/add-studio`, `/my-listings`, and `/studios/edit/[id]` routes with read-only host identity, custom delete confirmation modal, server-side ownership enforcement (`403`), and host booking confirmation (`Pending` → `Confirmed` with overlap prevention).
- **Guest Bookings Management:** Protected `/my-bookings` page displaying `Pending`, `Confirmed`, `Completed`, and `Cancelled` status badges and modal-confirmed cancellation for `Pending` bookings.
- **Light / Dark Theme & Custom 404:** Class-based light/dark mode toggle in the Navbar, responsive mobile/tablet/desktop layouts, and a branded 404 page.

---

## Technology Stack

- **Frontend:** Next.js `16.4.6` (App Router), React `19.3.0`, Tailwind CSS `4.3.3` (`@tailwindcss/postcss`), `better-auth`, `lucide-react`, `sonner`
- **Backend:** Node.js, Express `5.3.0`, MongoDB Native Driver `7.9.1`, Better Auth `1.7.28` (`mongodbAdapter` + `jwt`)
- **Deployment:** Vercel (separate frontend and backend projects)

---

## Environment Variable Names

Configure in `.env.local` locally (see `.env.example`) and in Vercel Project Settings:

- `NEXT_PUBLIC_API_URL` *(Backend base URL, e.g. `http://localhost:5000` locally or `https://studiospace-server-two-sigma.vercel.app` in production)*

*(Backend environment variable names are documented in `StudioSpace-server/README.md`: `PORT`, `NODE_ENV`, `CLIENT_URL`, `MONGODB_URI`, `DB_NAME`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and optional `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.)*

---

## Local Installation & Setup

1. Clone and start the backend first:
   ```bash
   git clone https://github.com/tahmina-tanni/StudioSpace-server.git
   cd StudioSpace-server
   npm install
   cp .env.example .env
   npm run dev
   ```
2. Clone and start the frontend:
   ```bash
   git clone https://github.com/tahmina-tanni/StudioSpace-client.git
   cd StudioSpace-client
   npm install
   cp .env.example .env.local
   npm run dev
   ```
3. Open `http://localhost:3000`.

---

## Examiner Test Account Note

No personal credentials are stored in this repository. To test authenticated workflows on the live deployment, register a fresh account at `/register` (or create a dedicated low-privilege demo account via the registration page and verify it before sharing).
