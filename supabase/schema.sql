-- Paws & Payroll — Supabase schema
-- Run this in the Supabase SQL editor (or via the CLI) on a fresh project.

create extension if not exists "uuid-ossp";

-- ── Clients ─────────────────────────────────────────────
create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) not null,
  name text not null,
  email text,
  phone text,
  pet_name text,
  pet_notes text,
  daily_rate numeric(10,2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Invoices ────────────────────────────────────────────
create table if not exists public.invoices (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) not null,
  client_id uuid references public.clients(id) not null,
  invoice_number text not null,
  period_start date not null,
  period_end date not null,
  days_billed integer not null default 0,
  daily_rate numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  service_description text,
  status text not null default 'unpaid' check (status in ('unpaid', 'paid', 'void')),
  issued_date date not null default current_date,
  due_date date,
  created_at timestamptz not null default now()
);

-- ── Time entries (billable days) ───────────────────────
create table if not exists public.time_entries (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) not null,
  client_id uuid references public.clients(id) on delete cascade not null,
  entry_date date not null,
  services text[] not null default '{}',
  notes text,
  billable boolean not null default true,
  invoice_id uuid references public.invoices(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists time_entries_client_idx on public.time_entries (client_id);
create index if not exists time_entries_invoice_idx on public.time_entries (invoice_id);
create index if not exists invoices_client_idx on public.invoices (client_id);

-- ── Row Level Security ──────────────────────────────────
-- Single-tenant-per-row: every row is scoped to the owner (business account)
-- who created it, so each pet-sitting business only ever sees its own data.

alter table public.clients enable row level security;
alter table public.invoices enable row level security;
alter table public.time_entries enable row level security;

create policy "Owners manage their own clients"
  on public.clients for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners manage their own invoices"
  on public.invoices for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners manage their own time entries"
  on public.time_entries for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
