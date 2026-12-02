# SoyaTrack

Proper cloud web app for a soybean trading / aggregation business — buys from farmers through agents, supplies companies in bulk, tracks stock, balances and true profit. Built from the original SoyaTrack Manager MVP, upgraded from single-device offline storage to a shared cloud system.

**Dashboards:** Admin (full business), Agent (mobile-first, own purchases only), Company (read-only deliveries, invoices and statement).

## Stack — 100% free tier

- Next.js 16 (App Router) + React 19 + TypeScript, hosted on **Vercel Hobby (free)**
- **Supabase Free** — Postgres, Auth (email + password), Row Level Security, Storage
- Tailwind CSS 4, React Hook Form + Zod, Recharts

## Free setup, step by step

### 1. Create a Supabase project
Go to supabase.com → New project (free). Wait for it to finish setting up. In **Project Settings → API**, copy the Project URL and the `anon` public key.

### 2. Run the database schema
In Supabase Dashboard → **SQL Editor** → New query, paste the whole of `supabase/schema.sql` and Run. This creates all tables, the dashboard totals view, and the Row Level Security policies (admin sees all, agents only their own purchases, companies only their own deliveries).

### 3. Create the first admin user
In Supabase Dashboard → **Authentication → Users → Add user**, create a user with your email and a password (tick auto-confirm). Copy that user's UUID, then run this in the SQL Editor (replace the values):

```sql
insert into public.profiles (id, role, full_name, phone)
values ('PASTE-USER-UUID-HERE', 'admin', 'Your Name', 'Your Phone');
```

Only the first admin is created this way. After that, the admin manages every login inside the app — no Supabase dashboard needed:

- **Agents and admins:** Admin → Agents & logins → "Add a login" (choose the role). Each agent row has a **Make admin** button, and each admin row a **Make agent** button, to change roles.
- **Company logins:** Admin → Companies → "Company logins" (add the company first, then its login).

In-dashboard login creation uses `POST/PATCH /api/admin/users`, which verifies the caller is an admin and then uses the Supabase Auth Admin API through the server-only `SUPABASE_SERVICE_ROLE_KEY` (see step 4). If that key is missing, the pages show a notice and login creation stays off.

### 4. Set environment variables
Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server only, never in the browser
```

If these are not set, the app still builds and runs — pages show a "Connect Supabase" notice instead of crashing.

### 5. Run locally / deploy on Vercel
Local: `npm install` then `npm run dev`.
Deploy: push this repo to GitHub, then on vercel.com → New Project → Import the repo, add the same three environment variables, and Deploy. Every push to `main` redeploys automatically.

## How profit is worked out
Profit uses the **weighted average purchase cost** of the soybeans actually supplied (revenue − cost of goods sold − expenses). Unsold stock stays as stock value, so buying a lot in one month does not make profit look artificially bad. See `lib/calculations.ts`.

## Project structure
- `app/admin/*` — admin dashboard, purchases, supplies, expenses, agents, companies, reports (CSV)
- `app/agent/*` — agent dashboard + purchase recording (agent can only see their own records)
- `app/company/*` — company dashboard / statement (read-only)
- `app/login` — Supabase Auth email + password login (no public sign-up)
- `lib/calculations.ts` — pure, testable totals (stock, weighted-average cost, profit, balances)
- `supabase/schema.sql` — full database + RLS
