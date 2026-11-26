-- SoyaTrack — Supabase schema (run in Supabase Dashboard > SQL Editor)
-- Free tier. Safe to run once on a fresh project.

create type public.user_role as enum ('admin','agent','company');
create type public.expense_category as enum ('Transportation','Loading / offloading','Agent commission','Warehouse','Staff / salaries','Repairs','Bank charges','Other');

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null, contact_name text, phone text, email text, address text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null,
  full_name text not null, phone text,
  company_id uuid references public.companies(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  agent_id uuid not null references public.profiles(id),
  farmer_name text not null, location text,
  tonnes numeric(12,3) not null check (tonnes > 0),
  rate_per_tonne numeric(14,2) not null check (rate_per_tonne >= 0),
  total numeric(16,2) generated always as (tonnes * rate_per_tonne) stored,
  ref text, notes text, created_at timestamptz not null default now()
);

create table public.purchase_payments (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  amount numeric(16,2) not null check (amount > 0),
  date date not null default current_date, method text, note text,
  created_at timestamptz not null default now()
);

create table public.supplies (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  company_id uuid not null references public.companies(id),
  tonnes numeric(12,3) not null check (tonnes > 0),
  rate_per_tonne numeric(14,2) not null check (rate_per_tonne >= 0),
  total numeric(16,2) generated always as (tonnes * rate_per_tonne) stored,
  invoice_ref text, notes text, created_at timestamptz not null default now()
);

create table public.supply_payments (
  id uuid primary key default gen_random_uuid(),
  supply_id uuid not null references public.supplies(id) on delete cascade,
  amount numeric(16,2) not null check (amount > 0),
  date date not null default current_date, method text, note text,
  created_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  category public.expense_category not null default 'Other',
  amount numeric(16,2) not null check (amount > 0),
  payee text, description text, created_at timestamptz not null default now()
);

create table public.stock_adjustments (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  tonnes numeric(12,3) not null, -- signed: negative = loss / shrinkage
  reason text not null, note text, created_at timestamptz not null default now()
);

-- Helpers (security definer to avoid RLS recursion on profiles)
create or replace function public.my_role() returns public.user_role language sql stable security definer set search_path = public as $$ select role from public.profiles where id = auth.uid() $$;
create or replace function public.my_company_id() returns uuid language sql stable security definer set search_path = public as $$ select company_id from public.profiles where id = auth.uid() $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select coalesce(public.my_role() = 'admin', false) $$;

-- Dashboard totals view (profit uses weighted-average cost, not total purchase cost)
create or replace view public.dashboard_totals as
select
  coalesce((select sum(tonnes) from purchases),0) as tonnes_bought,
  coalesce((select sum(tonnes) from supplies),0) as tonnes_supplied,
  coalesce((select sum(tonnes) from purchases),0) - coalesce((select sum(tonnes) from supplies),0) + coalesce((select sum(tonnes) from stock_adjustments),0) as stock_on_hand,
  coalesce((select sum(total) from supplies),0) as revenue,
  coalesce((select sum(amount) from expenses),0) as expenses,
  case when coalesce((select sum(tonnes) from purchases),0) = 0 then 0
       else (select sum(total) from purchases) / (select sum(tonnes) from purchases) end as weighted_avg_cost,
  coalesce((select sum(total) from supplies),0)
    - coalesce((select sum(tonnes) from supplies),0) * (case when coalesce((select sum(tonnes) from purchases),0)=0 then 0 else (select sum(total) from purchases)/(select sum(tonnes) from purchases) end)
    - coalesce((select sum(amount) from expenses),0) as true_profit;

-- Row Level Security
alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_payments enable row level security;
alter table public.supplies enable row level security;
alter table public.supply_payments enable row level security;
alter table public.expenses enable row level security;
alter table public.stock_adjustments enable row level security;

-- profiles: read own; admin read/update all; company/agent may read names needed is handled by admin-only list (agents page is admin-only)
create policy "profiles own read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles admin update" on public.profiles for update using (public.is_admin());
create policy "profiles admin insert" on public.profiles for insert with check (public.is_admin());
create policy "profiles admin delete" on public.profiles for delete using (public.is_admin());

-- companies: admin all; company user reads own company
create policy "companies admin all" on public.companies for all using (public.is_admin()) with check (public.is_admin());
create policy "companies own read" on public.companies for select using (id = public.my_company_id());

-- purchases: admin all; agent only own
create policy "purchases admin all" on public.purchases for all using (public.is_admin()) with check (public.is_admin());
create policy "purchases agent read" on public.purchases for select using (agent_id = auth.uid());
create policy "purchases agent insert" on public.purchases for insert with check (agent_id = auth.uid() and public.my_role() = 'agent');

-- purchase_payments: admin all; agent only for own purchases
create policy "pp admin all" on public.purchase_payments for all using (public.is_admin()) with check (public.is_admin());
create policy "pp agent read" on public.purchase_payments for select using (exists (select 1 from public.purchases p where p.id = purchase_id and p.agent_id = auth.uid()));
create policy "pp agent insert" on public.purchase_payments for insert with check (exists (select 1 from public.purchases p where p.id = purchase_id and p.agent_id = auth.uid()));

-- supplies: admin all; company only own
create policy "supplies admin all" on public.supplies for all using (public.is_admin()) with check (public.is_admin());
create policy "supplies company read" on public.supplies for select using (company_id = public.my_company_id());

-- supply_payments: admin all; company only own supplies
create policy "sp admin all" on public.supply_payments for all using (public.is_admin()) with check (public.is_admin());
create policy "sp company read" on public.supply_payments for select using (exists (select 1 from public.supplies s where s.id = supply_id and s.company_id = public.my_company_id()));

-- expenses & stock adjustments: admin only
create policy "expenses admin all" on public.expenses for all using (public.is_admin()) with check (public.is_admin());
create policy "adjustments admin all" on public.stock_adjustments for all using (public.is_admin()) with check (public.is_admin());
