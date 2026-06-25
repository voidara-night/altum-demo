# Deployment (Railway)

The repo deploys as **two services** from one monorepo, plus a Postgres database. Railway is the
target, but any Node host + managed Postgres works the same way.

## Database

Use **Neon** (or Railway's Postgres plugin). Either gives a `DATABASE_URL`. Run migrations against it
once: `pnpm db:deploy` (alias for `prisma migrate deploy`) and optionally `pnpm db:seed`.

## Service 1 — API (`apps/api`)

- **Root directory**: `apps/api`
- **Install**: `pnpm install` (run at repo root; Railway detects the workspace)
- **Build**: `pnpm --filter @altum/shared build && pnpm --filter @altum/api db:generate`
  (shared must be built first so the API can import it; `db:generate` produces the Prisma client)
- **Start**: `pnpm --filter @altum/api start` (runs `tsx src/index.ts`)
- **Pre-deploy / release**: `pnpm --filter @altum/api db:deploy`
- **Env vars**:
  ```env
  DATABASE_URL=...               # Neon / Railway Postgres
  JWT_SECRET=<long-random>
  PORT=4000                      # Railway injects PORT; the app reads it
  WEB_ORIGIN=https://<web-domain>   # for CORS
  WHATSAPP_PROVIDER=mock         # flip to meta/dialog360 when creds are ready
  # + META_WA_* / D360_* when going live (see WHATSAPP_SETUP.md)
  ```

## Service 2 — Web (`apps/web`)

- **Root directory**: `apps/web`
- **Build**: `pnpm --filter @altum/shared build && pnpm --filter @altum/web build`
- **Start**: `pnpm --filter @altum/web start`
- **Env vars**:
  ```env
  NEXT_PUBLIC_API_URL=https://<api-domain>
  ```
  (Baked in at build time — set it before building.)

## Wiring

- Point the web service's `NEXT_PUBLIC_API_URL` at the API service's public URL.
- Set the API's `WEB_ORIGIN` to the web service's public URL (CORS).
- If using real WhatsApp, set the provider webhook callback to
  `https://<api-domain>/api/whatsapp/webhook` (see [WHATSAPP_SETUP.md](WHATSAPP_SETUP.md)).

## Notes

- Dev and prod both run Postgres, so there are no dialect surprises.
- The API runs via `tsx` (no separate compile step) — simple and reliable for this prototype. For a
  hardened production build you'd compile to JS, but it's not required to ship.
