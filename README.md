# CupCast 2026

A production-oriented World Cup 2026 prediction platform built with Next.js 15, TypeScript, TailwindCSS, Supabase, React Query, Zod, and Framer Motion.

## Features

- Mobile-first dark fantasy sports UI
- Supabase magic-link authentication
- Match prediction cards with optimistic updates
- Prediction locking before kickoff
- SQL-backed scoring engine and leaderboard calculations
- Gamification badge schema
- Dynamic OpenGraph ranking cards
- Admin fixture sync dashboard
- Loading skeletons, error boundary, SEO metadata, and reusable UI primitives

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Apply `supabase/migrations/001_initial_schema.sql` in Supabase before using live data.

## Required Environment

```bash
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
FOOTBALL_DATA_API_KEY=
MATCH_SYNC_SOURCE=
```

Use `MATCH_SYNC_SOURCE=https://api.football-data.org/v4/competitions/WC/matches` to sync every available World Cup match. Add `MATCH_SYNC_MATCHDAY=1` locally only when you want to limit the provider request to one matchday.

`FOOTBALL_DATA_API_KEY` is sent to football-data.org as `X-Auth-Token`. `SUPABASE_SECRET_KEY` must be a Supabase secret key with the `sb_secret_...` format, not the publishable key. The older `SUPABASE_SERVICE_ROLE_KEY` name still works as a fallback for legacy projects.

## Data Jobs

```bash
npm run sync:matches
npm run score:matches
```

Use cron or scheduled functions for both jobs in production.

## Notes

The repository includes the architecture, schema, services, hooks, UI components, scoring engine, leaderboard view, dynamic OG route, sync scripts, and deployment/security recommendations requested. Seed all 2026 teams once groups are known, then provider sync can keep fixtures and results current.
