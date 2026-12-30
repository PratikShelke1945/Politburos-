# Politburos — Community Meetups PWA

A mobile-first installable Progressive Web App (PWA) for **Politburos**, a ~20-member community in **PCMC and Pune** that meets for **chess, book reading, discussions, and debates**.

> **Current Status:** Frontend-complete with a centralized async service layer (`localStorage` + seeded mock data). Ready to connect to a **Java Spring Boot + PostgreSQL** backend next.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Routing:** React Router v7 (`BrowserRouter`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** Lucide React
- **PWA:** `vite-plugin-pwa` (Web App Manifest, PNG/SVG icons, Workbox service worker)

---

## Folder Structure

```text
PCMC/
├── public/
│   ├── favicon.svg
│   └── icons/                  # 192x192, 512x512, maskable-512, apple-touch-icon
├── src/
│   ├── components/             # Layout, RouteGuards, EventCard, EventForm, StateViews, Badges
│   ├── config/
│   │   └── api.ts              # Centralized VITE_API_BASE_URL & REST endpoint registry
│   ├── context/
│   │   └── AuthContext.tsx     # Session state & role helpers (Member / Host / Admin)
│   ├── data/
│   │   ├── seed.ts             # Initial 20 users, admin, sample host app, events, RSVPs
│   │   └── venues.ts           # 4 meetup venues (2 PCMC + 2 Pune)
│   ├── pages/                  # LoginPage, EventsPage, EventDetailPage, MyEventsPage,
│   │                           # HostDashboardPage, HostEventFormPage, AdminDashboardPage
│   ├── services/
│   │   └── communityService.ts # Single async data-access layer (localStorage now, REST later)
│   ├── types/
│   │   └── index.ts            # Domain models, form inputs, ServiceError
│   └── utils/
│       └── eventDisplay.ts     # Shared badges and date/time formatters
├── .env.example
├── .gitignore
├── vercel.json                 # SPA rewrite & PWA service worker cache headers
├── vite.config.ts              # Vite + Tailwind + VitePWA manifest & Workbox config
└── package.json
```

---

## Core Features

- **Member Flow:** Browse upcoming events, filter by `chess` / `books` / `discussion` / `debate`, inspect event details (title, type, description, date, time, venue, host, seats left), RSVP / cancel RSVP (blocks duplicates & full events), and manage reservations in **My Events**.
- **Mock Login, Friend Registration & About (`♞`):**
  - Pick from seeded Member/Host accounts or sign in by registered email.
  - **Join as Member** using a valid `@gmail.com` address.
  - **Apply as Host** (`Chess`, `Reading`, or `Debate` host) with email, phone number, and a one-page bio (500+ characters).
  - Click the **`♞ About`** symbol/tab to read who Politburos is, what the club does, and what’s next.
- **Host Flow (`/host`):** Protected by `RequireHost` (blocked for Members). Hosts can create, edit, and cancel events (restricted to the 2 PCMC + 2 Pune venues) and inspect who has RSVPed.
- **Admin Flow (`/admin`):** Protected by `RequireAdmin`. Admin login (demo passcode `admin2026`) opens the approval queue to approve or reject pending host applications.

---

## Getting Started (Local Development)

### Prerequisites
- Node.js 20+ and npm

### Installation
```bash
npm install
```
*(On Windows PowerShell where script execution is restricted, use `npm.cmd` instead of `npm`.)*

### Environment Variables
Copy `.env.example` to `.env.local` if you want to override defaults locally:
```bash
cp .env.example .env.local
```
Available variables:
- `VITE_DATA_MODE` — `mock` (default, uses `localStorage`) or `api` (for Spring Boot integration)
- `VITE_API_BASE_URL` — Base URL of the future Spring Boot backend (default: `http://localhost:8080`)

### Run Locally
```bash
npm run dev
```
Open `http://localhost:5173`.

### Typecheck & Production Build
```bash
npm run typecheck
npm run build
npm run preview
```

---

## GitHub Workflow

- Keep `main` as the stable production branch connected to Vercel.
- Create a `dev` branch (or feature branches such as `feat/spring-boot-api`) for ongoing development, and merge into `main` when ready to deploy.

---

## Vercel Deployment Settings

This repository is ready for Vercel static/SPA deployment from the root directory:

- **Framework Preset:** `Vite`
- **Root Directory:** `./` (default)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Routing:** Configured via `vercel.json` (`/(.*) -> /index.html`) so client-side routes refresh cleanly without 404s.
- **Environment Variables (Vercel Dashboard):** Set `VITE_API_BASE_URL` (and `VITE_DATA_MODE`) per environment once the Spring Boot backend is deployed.

---

## Future Spring Boot + PostgreSQL Integration Notes

1. **Centralized API Config:** All backend URLs and endpoint paths are defined in `src/config/api.ts` (`API_CONFIG`, `API_ENDPOINTS`, `apiRequest`). UI components never construct URLs or call `fetch` directly.
2. **Service Layer Swap:** All data operations live in `src/services/communityService.ts`. Replace the `localStorage` logic inside those async functions with `apiRequest(...)` calls to your Spring Boot controllers.
3. **Backend Requirements When Connecting:**
   - Enable **CORS** in Spring Boot (`@CrossOrigin` / `CorsConfigurationSource`) allowing `http://localhost:5173` and your Vercel production/preview URLs.
   - Enforce **authentication and role authorization** (`MEMBER`, `HOST`, `ADMIN`) on the Spring Boot server (never rely solely on client-side route guards or demo passcodes in production).
   - Store users, host applications, events, and RSVPs in **PostgreSQL** with unique constraints on `(event_id, user_id)` for RSVPs and transactional seat-limit checks.
