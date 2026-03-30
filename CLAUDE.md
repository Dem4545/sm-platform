# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Sicim Camp Access** — A Next.js 14 camp visitor access management system with role-based access control. Sponsors submit visitor requests; security personnel review and approve/reject them. Built with Supabase as the backend (PostgreSQL + Auth).

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## Environment Variables Required

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Architecture

### Auth & Routing

- **`middleware.ts`** — Protects `/dashboard` and `/requests/*` routes by verifying Supabase session tokens before the request reaches pages.
- **`app/dashboard/page.tsx`** — Entry point after login; reads user role from `users` table and redirects: sponsors → `/requests/new`, security → `/requests`.

### Data Flow

All pages are **client components** that query Supabase directly via the browser using the anon key. There is no API layer — data access is enforced entirely through **Row-Level Security (RLS)** policies in PostgreSQL.

- **`lib/supabase.ts`** — Single Supabase client initialized with env vars.
- **`app/login/page.tsx`** — Email/password auth via `supabase.auth.signInWithPassword`.
- **`app/requests/new/page.tsx`** — Sponsor-only form; auto-fills sponsor profile from `users` table.
- **`app/requests/page.tsx`** — Security-only list; joins `visitor_requests` with `users` for sponsor details; approve/reject updates `status` and `reviewed_by`.

### Database Schema (Supabase/PostgreSQL)

**`users`**: `id` (UUID, mirrors auth.users), `full_name`, `company`, `contact`, `role` (enum: `'sponsor' | 'security'`)

**`visitor_requests`**: `id`, `visitor_name`, `visitor_company`, `vehicle_model`, `vehicle_color`, `vehicle_plate`, `arrival_datetime`, `duration_days` (1–30), `sponsor_id` (FK→users), `status` (enum: `'pending' | 'approved' | 'rejected'`), `reviewed_by` (FK→users), timestamps

Migrations live in `supabase/migrations/`. RLS policies ensure sponsors only see their own requests; security can see and update all.

### Key Constraints

- `duration_days` is constrained to 1–30 days at the database level.
- Status transitions are one-way: pending → approved/rejected; no reversal logic exists.
- User roles are set directly in the `users` table — there is no self-registration flow for assigning roles.
