# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GainsDB is a full-stack fitness/gym tracking application built as a pnpm monorepo with two packages:
- `gainsdb-front` — Next.js 15 frontend
- `gainsdb-back` — Express.js backend with Prisma + PostgreSQL

## Commands

All commands run from the repo root unless noted.

```bash
# Run both frontend and backend in parallel
pnpm dev

# Frontend only (from gainsdb-front/)
pnpm dev          # Turbopack dev server
pnpm build
pnpm lint

# Backend only (from gainsdb-back/)
pnpm dev          # node src/server.js
pnpm db:generate  # regenerate Prisma client after schema changes
pnpm db:seed      # seed the database
```

There are no tests currently implemented.

## Architecture

### Authentication Flow

- **Frontend**: NextAuth.js v4 with `CredentialsProvider` — config in `gainsdb-front/lib/auth.ts`
- **Backend**: JWT (Bearer token in `Authorization` header) — middleware in `gainsdb-back/src/middleware/authMiddleware.js`
- Login hits the backend, receives a JWT, which NextAuth stores in the session and includes in all subsequent API requests via `fetchRequests.ts`
- Protected user routes live under `/user/*` and are gated by NextAuth session checks

### Frontend (`gainsdb-front/`)

- **Next.js App Router** — pages under `app/`; protected routes under `app/user/`
- **Styling**: CSS Modules + Tailwind CSS with custom design tokens in `styles/tokens.css`
- **State**: Multiple React Contexts in `contexts/` — `WaiterProvider` (loading), `AuthProvider`, `MobileProvider` (768px breakpoint), `PopupProvider`, `ErrorProvider`, `LoadedContext`
- **API calls**: All backend requests go through `utils/fetchRequests.ts` using Axios
- **TypeScript path alias**: `@/*` maps to `./*` (repo root-relative within the package)

### Backend (`gainsdb-back/`)

- **Express.js** REST API; public routes at `/api/*`, protected user routes at `/api/user/*`
- **Prisma ORM** with PostgreSQL — schema at `prisma/schema.prisma`; models: `users`, `exercises`, `workouts`, `workout_exercises`, `sets`, `user_exercises`, `body_weight_entries`, `suggestions`
- Route modules in `src/routes/` organized by feature (workouts, exercises, dashboard, profile, suggestions, bodyWeight, settings, auth)
- Complex workout data transformations live in `src/utils/workoutProcessing.js`
- CORS origins are environment-based (localhost in dev, production domains in prod)

### Key Data Flow

User logs in → NextAuth session stores JWT → frontend sends JWT as Bearer token → `authMiddleware.js` verifies it → route handlers use `req.user.id` for all DB queries via Prisma
