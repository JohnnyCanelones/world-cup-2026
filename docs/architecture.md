# CupCast 2026 Architecture

## Stack

- Next.js 15 App Router with Server Components for route shells, metadata, and static structure.
- Client Components only where interactivity is required: prediction forms, auth form, bottom navigation state, admin sync, and animated lists.
- Supabase Auth, Postgres, RLS, SQL functions, and service-role scripts for privileged operations.
- React Query for browser-side caching, optimistic prediction mutations, and targeted invalidation.
- Zod for all prediction and provider-sync input validation.
- TailwindCSS for a mobile-first dark sports UI with WCAG AA focus states and contrast-conscious colors.
- Framer Motion via `LazyMotion` for lightweight list and card animations.

## Folder Structure

- `app/` route handlers, pages, metadata, loading and error boundaries.
- `components/ui/` accessible primitives shared across features.
- `components/matches/`, `components/leaderboard/`, `components/admin/`, `components/auth/` feature components.
- `hooks/` React Query hooks.
- `lib/services/` browser-safe data services.
- `lib/supabase/` browser, server, and service-role clients.
- `lib/scoring/` reusable scoring engine for tests, scripts, and future edge jobs.
- `lib/validations/` Zod schemas for user and sync inputs.
- `scripts/` scheduled or CI-invoked data jobs.
- `supabase/migrations/` database schema, RLS, views, and scoring functions.

## Data Flow

1. Admins sync provider fixtures through `/api/sync/matches` or `npm run sync:matches`.
2. Users sign in with Supabase magic links and upsert predictions through React Query.
3. Prediction writes are guarded in both app code and Postgres triggers using `locked_at`.
4. Final match scores are synced, then `npm run score:matches` calls `score_finished_match`.
5. The SQL function updates prediction points, exact/outcome flags, profile totals, and dense ranks.
6. The UI reads the `leaderboard_entries` view and renders shareable cards through `/api/og/rank/[userId]`.

## Mobile UX

- Bottom navigation keeps the primary fantasy loop one thumb away.
- Match cards use stable score controls to avoid layout shift while saving.
- Loading skeletons mirror final layout dimensions.
- Tap targets are at least 40px tall, with visible focus rings.
- Admin controls are separated from the prediction loop and should be permission-gated with RLS plus route checks.

## Security

- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.
- Enforce RLS for every table.
- Duplicate critical prediction lock rules in Postgres triggers.
- Use service-role scripts only in trusted CI/cron environments.
- Restrict admin routes by checking the authenticated profile role.
- Never trust provider payloads without Zod validation.

## Deployment

- Deploy the Next.js app to Vercel.
- Run Supabase migrations before first deploy.
- Configure environment variables from `.env.example`.
- Add cron jobs for fixture sync and scoring after final scores.
- Enable Supabase email auth redirect URLs for production and preview domains.
- Monitor route handler errors and script logs in the hosting provider.
