# Kaamora Control Center

An internal admin dashboard, separate from the KAAMORA codebase and
deployment, that regulates the live KAAMORA app over its `/api/control/*`
API: pricing & commission, cities & pincodes, service prices, feature
flags, and live platform stats (users, customers, professionals,
bookings, revenue).

This app has **no code shared with KAAMORA** — it only talks to it over
HTTPS, authenticated with a shared secret (`KAAMORA_CONTROL_KEY`), so a
change saved here is read by KAAMORA on its very next request. Nothing
here is cached long-term on either side.

## Setup

1. `npm install`
2. Create a free Postgres database just for this app (e.g. a new Neon
   project, or Vercel Postgres) — this only ever stores this dashboard's
   own admin accounts (email + password hash), nothing from KAAMORA.
3. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL` (the
   database from step 2) and `ADMIN_SESSION_SECRET`.
4. On the KAAMORA side, set the matching `CONTROL_API_KEY` environment
   variable (same value as `KAAMORA_CONTROL_KEY` here) — in Vercel's
   project settings for KAAMORA, and redeploy it once after adding it.
5. `npm run dev`, open `/signup` to create the first (owner) account —
   this only works once, before any account exists; after that, sign in
   at `/login` and add teammates by signing up while already signed in.

## Deploying

Deploy this repo to Vercel like any other Next.js app (separate Vercel
project from KAAMORA). Set the same environment variables there.

## What's wired up today

- **Pricing & Commission**: our commission %, GST rate, flat platform
  fee, worker discount bounds, and each service's base price — all
  applied by KAAMORA immediately.
- **Cities & Pincodes**: add a city, activate/deactivate it, bulk-add
  pincodes to expand coverage.
- **Feature Flags**: `new_signups_enabled` and `book_again_enabled` are
  actively enforced by KAAMORA today. The remaining flags
  (`instant_dispatch_enabled`, `saved_professionals_enabled`,
  `coupons_enabled`, `messaging_enabled`) are stored and shown here, but
  KAAMORA doesn't check them at those exact gates yet — ask to have a
  flag wired to a specific behaviour and it can be connected the same
  way `new_signups_enabled` was.
- **Overview**: live counts of total users, customers, professionals
  (approved/pending), bookings, and revenue — read directly from
  KAAMORA's database via the control API, not cached here.
