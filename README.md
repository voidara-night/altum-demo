# Altum Dealership — Lead Qualification & Follow-up Platform

A web platform for **Altum Dealership** (used cars, Hispanic market, Houston TX + Wheeling IL) that
pre-qualifies leads with a transparent scoring engine, follows up automatically over WhatsApp, and
gives the BDC team a dashboard to work each lead — with fully separated data per location.

> **Prototype** — built to demonstrate the full flow end to end. WhatsApp runs in a `mock` mode by
> default so it's always demoable; real **Meta Cloud API** and **360dialog** providers drop in via a
> single env var (see [docs/WHATSAPP_SETUP.md](docs/WHATSAPP_SETUP.md)).

## Features

1. **5-question scoring engine** — credit, down payment, bank account, ID type, trade-in → **Filtro A**
   (high priority), **Filtro B** (worth fighting for), or **Rechazado**. Transparent, data-driven, and
   tunable without code (`packages/shared/src/scoring/default-config.ts`).
2. **WhatsApp Business API** — automated first-touch message on submission + two-way conversation.
   Mock / Meta Cloud API / 360dialog behind one interface.
3. **BDC dashboard** — lead list with score & classification, score breakdown ("why"), WhatsApp thread,
   follow-up status workflow.
4. **Multi-tenant** — Houston and Wheeling each see only their own leads (JWT + per-dealer scoping).
5. **Spanish landing page** — multi-step pre-qualification form feeding leads straight into the system.

## Tech stack

Next.js (App Router) · Node.js + Express · PostgreSQL (Prisma) · WhatsApp (Meta Cloud API / 360dialog) ·
TypeScript · Tailwind CSS · Zod. Monorepo via **pnpm workspaces + Turborepo**. Deploys to **Railway**.

## Structure

```
altum/
├── apps/
│   ├── web/     Next.js — landing, Spanish form, BDC dashboard
│   └── api/     Express + Prisma — REST API, scoring persistence, WhatsApp
└── packages/
    └── shared/  Scoring engine, question schema, enums, zod validation, WhatsApp
                 interface — the single source of truth used by BOTH apps.
```

## Quick start

Prerequisites: Node ≥ 20 and pnpm 10 (`corepack enable`).

```bash
pnpm install

# 1. Database — create a free Postgres at https://neon.tech, copy the connection string.
cp apps/api/.env.example apps/api/.env      # then paste DATABASE_URL + set JWT_SECRET
cp apps/web/.env.example apps/web/.env.local

# 2. Migrate + seed demo data (2 dealers, 2 BDC users, sample leads & conversations)
pnpm db:migrate
pnpm db:seed

# 3. Run everything (shared in watch + API on :4000 + web on :3000)
pnpm dev
```

Open **http://localhost:3000**.

> On this machine the pnpm store lives on `C:` (see `~/.npmrc`) because the `E:` project drive throws
> `EBUSY` on pnpm's store renames. Keep that config or move the project to a normal NTFS volume.

### Demo logins

| Location    | Email                       | Password     |
| ----------- | --------------------------- | ------------ |
| Houston, TX | `bdc.houston@altum.test`    | `Altum2026!` |
| Wheeling, IL| `bdc.wheeling@altum.test`   | `Altum2026!` |

## Demo script

1. **Public** → http://localhost:3000 → **Empezar mi pre-calificación** → answer the 5 Spanish questions
   → enter name/phone/location → see the instant classification result.
2. **Dashboard** → log in as **Houston** → the new lead appears with its Filtro badge and score; only
   Houston leads are visible. Open it → see the **score breakdown** and the auto-sent WhatsApp message.
3. **WhatsApp** → click **⚡ Simular respuesta del cliente** → the inbound reply appears in the thread and
   the lead auto-advances `Nuevo → Contactado`. Send a manual reply via the composer / snippets.
4. **Lifecycle** → move the lead `Contactado → Cita agendada`; only valid transitions are offered.
5. **Tenancy** → log out, log in as **Wheeling** → confirm the data is completely separate.

## Scoring rubric (default — client-tunable)

| Question        | Weight | Notes                                                            |
| --------------- | ------ | --------------------------------------------------------------- |
| Down payment    | 30     | Biggest lever in subprime auto                                  |
| Credit          | 25     | "No credit" scores **above** "poor" — ITIN first-timers welcome |
| Bank account    | 15     |                                                                 |
| ID type         | 15     | ITIN & Matrícula Consular are **financeable**, not disqualifying |
| Trade-in        | 15     | Equity acts as extra down payment                              |

Thresholds: **≥70 → Filtro A**, **45–69 → Filtro B**, **<45 → Rechazado**. Hard rules: no valid ID forces
Rechazado; prime + bank + good down fast-tracks to Filtro A; strong cash/trade floors to Filtro B. All
weights, thresholds, and rules live in one config object.

## Commands

| Command          | What it does                                          |
| ---------------- | ----------------------------------------------------- |
| `pnpm dev`       | Run shared (watch) + API + web together               |
| `pnpm build`     | Build all packages                                    |
| `pnpm typecheck` | Typecheck all packages                                |
| `pnpm test`      | Run the scoring engine unit tests                     |
| `pnpm db:migrate`| Prisma migrate (dev)                                  |
| `pnpm db:seed`   | Seed demo data                                        |
| `pnpm db:studio` | Open Prisma Studio                                    |

## More docs

- [docs/WHATSAPP_SETUP.md](docs/WHATSAPP_SETUP.md) — going live with Meta Cloud API or 360dialog.
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — deploying to Railway with managed Postgres.

## Security note

The GitHub remote currently has a personal access token embedded in its URL. Rotate that token and
reset the remote to `https://github.com/voidara-night/altum.git` before handing the repo over.
