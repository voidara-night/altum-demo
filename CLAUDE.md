# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Lead qualification & follow-up platform for Altum Dealership (used cars, Hispanic market, Houston TX +
Wheeling IL). A pnpm + Turborepo monorepo: a Next.js web app, an Express API, and a shared package.
See [README.md](README.md) for the product overview and demo script.

## Commands

- `pnpm dev` — run shared (watch) + API (:4000) + web (:3000) together via Turbo.
- `pnpm build` / `pnpm typecheck` — across all workspaces (Turbo builds `@altum/shared` first).
- `pnpm test` — scoring engine unit tests (Vitest). Single file: `pnpm --filter @altum/shared test`.
- `pnpm db:migrate` / `pnpm db:seed` / `pnpm db:studio` / `pnpm db:reset` — Prisma (target `apps/api`).
- Per-package: `pnpm --filter @altum/{web,api,shared} <script>`.

Requires `apps/api/.env` (`DATABASE_URL`, `JWT_SECRET`) and `apps/web/.env.local`
(`NEXT_PUBLIC_API_URL`). Copy from the `.env.example` files.

## Architecture — the important parts

- **`packages/shared` is the single source of truth.** The scoring engine (`scoring/score-lead.ts`,
  pure function), the ordered question schema (`scoring/questions.ts`), the data-driven rubric
  (`scoring/default-config.ts`), the status-transition rules (`scoring/transitions.ts`), zod schemas,
  domain enums, and the WhatsApp provider interface all live here and are imported by **both** apps.
  Its enum string values **must** stay in sync with the Prisma enums in `apps/api/prisma/schema.prisma`.
  It's a compiled package (tsup → ESM+CJS); apps consume it via `workspace:*`. Run `pnpm dev` so its
  watch build is live.

- **Scoring is authoritative on the server.** The web form may preview a score client-side (same shared
  function), but `apps/api` recomputes and persists it on submit. Classification = lead quality (engine);
  follow-up **status** = a separate axis the BDC drives (`canTransition`/`allowedTransitions`).

- **Multi-tenancy is enforced at the app layer.** JWT carries `{ userId, dealerId, role }`;
  `tenant.middleware` sets `req.dealerId`; every tenant-scoped Prisma query filters on it. The only
  unauthenticated write is public lead submission (`POST /api/leads`), which names a dealer by slug.

- **WhatsApp is provider-abstracted.** `WhatsAppProvider` (shared) has `mock`, `meta`, `dialog360`
  implementations selected by `WHATSAPP_PROVIDER`; the factory is `apps/api/src/whatsapp/`. Message
  **persistence lives in `conversation.service`, not the providers**, so all three share identical DB
  writes and the same inbound webhook path (`ingestInbound`). The dev `simulate-reply` endpoint feeds a
  fake inbound through that same path. See [docs/WHATSAPP_SETUP.md](docs/WHATSAPP_SETUP.md).

- **API runs via `tsx`** in dev and prod (no compile step) — ESM throughout. The web app fetches the API
  from client components with a Bearer token in localStorage (`apps/web/src/lib/api-client.ts`).

## Conventions & gotchas

- This machine's pnpm store is redirected to `C:` in `~/.npmrc` because the `E:` project drive throws
  `EBUSY` on pnpm/Prisma store renames. If installs or `prisma generate` fail with EBUSY, retry (often
  transient) or keep that config.
- `tsconfig.base.json` has `noUnusedLocals`/`noUnusedParameters` on — prefix intentionally-unused params
  with `_`.
- After changing `schema.prisma`, run `pnpm --filter @altum/api db:generate` (and a migration). Keep the
  Prisma enums and `packages/shared` enums identical.
