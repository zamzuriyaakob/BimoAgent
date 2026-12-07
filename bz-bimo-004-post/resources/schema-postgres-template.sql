-- ============================================================
-- TEMPLAT ASAS: PostgreSQL + RLS (PROVIDER-AGNOSTIC)
--
-- KOMPATIBEL: Neon, Supabase (Database sahaja), AWS RDS, Railway,
-- Azure Database for PostgreSQL, Timescale, self-hosted — Postgres 14+.
-- TIDAK bergantung pada Supabase Auth / Storage / PostgREST.
--
-- Jalankan di: Neon SQL Editor / Supabase SQL Editor / psql
-- ============================================================

-- ------------------------------------------------------------
-- 0. FUNGSI PEMBANTU & SESI (session GUC)
-- ------------------------------------------------------------
-- Identiti pengguna dibawa melalui GUC sesi 'app.user_id' dan 'app.user_role'.
-- API layer menetapkan nilai ini dalam setiap transaksi:
--   SELECT set_config('app.user_id', '<uuid>', true);
--   SELECT set_config('app.user_role', '<role>', true);
-- Policy RLS membaca nilai ini — jadi Postgres biasa (bukan Supabase) tetap
-- ada kawalan akses peringkat baris.
--
-- PENTING: JANGAN gunakan auth.uid() — fungsi itu milik Supabase sahaja.

create or replace function public.current_user_id()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('app.user_id', true), '')::uuid;
$$;

create or replace function public.current_role()
returns text
language sql
stable
as $$
  select nullif(current_setting('app.user_role', true), '');
$$;

create or replace function public.is_manager()
returns boolean
language sql
stable
as $$
  select coalesce(public.current_role(), '') in ('owner', 'manager');
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
as $$
  select coalesce(public.current_role(), '') = 'owner';
$$;

create or replace function public.is_authenticated()
returns boolean
language sql
stable
as $$
  select public.current_user_id() is not null;
$$;

-- Sentuh updated_at bila rekod diubah.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- 1. PENGGUNA, SESI & AKAUN (auth sendiri — bukan Supabase Auth)
-- ------------------------------------------------------------
-- password_hash = bcrypt (bcryptjs di Worker, kos 10 rounds).
-- sessions.token_hash = SHA-256 token mentah; token mentah hanya dalam cookie.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  full_name text not null,
  role text not null default 'staff'
    check (role in ('owner', 'manager', 'staff', 'customer')),
  phone text,
  whatsapp text,
  is_active boolean not null default true,
  must_change_password boolean not null default false,
  last_login_at timestamptz,
  is_deleted boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  user_agent text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. CONTOH JADUAL REKOD BISNES (sesuaikan ikut modul projek)
-- ------------------------------------------------------------
-- Piawaian Emas 1: setiap jadual rekod mesti ada soft-delete + restore.
create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null default 'active'
    check (status in ('active', 'inactive', 'archived')),
  amount numeric(12,2) not null default 0,
  created_by uuid references public.profiles(id),
  is_deleted boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_records_created_by on public.records (created_by);
create index if not exists idx_records_is_deleted on public.records (is_deleted);

-- Auto-touch updated_at
create or replace function public.apply_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_records_touch on public.records;
create trigger trg_records_touch
  before update on public.records
  for each row execute function public.apply_touch_updated_at();

-- ------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
-- ------------------------------------------------------------
-- Setiap jadual WAJIB ada RLS + policies. API layer HANYA boleh melihat baris
-- yang dibenarkan oleh GUC sesi.

alter table public.profiles   enable row level security;
alter table public.sessions  enable row level security;
alter table public.records   enable row level security;

-- profiles
create policy p_profiles_select on public.profiles
  for select to public
  using (public.is_authenticated() or public.is_owner());

create policy p_profiles_insert on public.profiles
  for insert to public
  with check (public.is_owner());

create policy p_profiles_update on public.profiles
  for update to public
  using (id = public.current_user_id() or public.is_manager())
  with check (id = public.current_user_id() or public.is_manager());

create policy p_profiles_delete on public.profiles
  for delete to public
  using (public.is_owner());

-- sessions — pengguna hanya boleh kendali sesi sendiri
create policy p_sessions_select on public.sessions
  for select to public
  using (user_id = public.current_user_id() or public.is_owner());

create policy p_sessions_insert on public.sessions
  for insert to public
  with check (user_id = public.current_user_id() or public.is_owner());

create policy p_sessions_delete on public.sessions
  for delete to public
  using (user_id = public.current_user_id() or public.is_owner());

-- records
create policy p_records_select on public.records
  for select to public
  using (public.is_authenticated() and not is_deleted or public.is_manager());

create policy p_records_insert on public.records
  for insert to public
  with check (created_by = public.current_user_id() or public.is_manager());

create policy p_records_update on public.records
  for update to public
  using (created_by = public.current_user_id() or public.is_manager())
  with check (created_by = public.current_user_id() or public.is_manager());

-- Recycle Bin: "delete" = soft delete, bukan padam fizikal.
create policy p_records_delete on public.records
  for delete to public
  using (public.is_manager());

-- ------------------------------------------------------------
-- 4. DATA DEMO AWAL (SEED DATA)
-- ------------------------------------------------------------
-- Gunakan ON CONFLICT DO NOTHING. created_by dibiarkan NULL supaya tiada
-- ralat Foreign Key sebelum pengguna demo wujud.
insert into public.records (id, title, status, amount, created_by)
values
  ('00000000-0000-0000-0000-000000000001', 'Rekod Demo 1 — Pakej Asas', 'active', 150.00, null),
  ('00000000-0000-0000-0000-000000000002', 'Rekod Demo 2 — Pakej Pro', 'active', 350.00, null),
  ('00000000-0000-0000-0000-000000000003', 'Rekod Demo 3 — Arkib Ujian', 'inactive', 90.00, null)
on conflict (id) do nothing;

-- ============================================================
-- NOTA UNTUK PEMBINA KOD
-- ============================================================
-- 1. Setiap permintaan API yang menyentuh DB MESTAL berjalan dalam transaksi
--    yang menetapkan GUC (lihat worker/src/db.js → withTx).
-- 2. Tanpa GUC, current_user_id() = NULL dan semua policy RLS menolak
--    (fail closed). Ini sengaja.
-- 3. Akaun demo TIDAK disemai dalam SQL (password_hash perlu bcrypt runtime).
--    Sediakan endpoint/butang "Muat Data Demo" di Worker untuk menjana
--    akaun demo dengan password_hash bcrypt sebenar.
