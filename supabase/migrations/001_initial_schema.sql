-- BuilderOS Database Schema
-- Run this in your Supabase SQL editor to initialize all tables

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- USERS (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role text default 'project_manager',
  company_name text,
  phone text,
  avatar_url text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- ============================================================
-- LEADS
-- ============================================================
create table public.leads (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  phone text,
  email text,
  address text,
  source text,
  status text default 'new_lead' check (status in ('new_lead','site_visit','estimate_in_progress','estimate_sent','negotiation','won','lost')),
  estimated_value numeric(12,2) default 0,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.leads enable row level security;
create policy "Users manage own leads" on public.leads for all using (auth.uid() = user_id);
create index on public.leads(user_id, status);

-- ============================================================
-- ESTIMATES
-- ============================================================
create table public.estimates (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  lead_id uuid references public.leads on delete set null,
  client_name text not null,
  title text not null,
  status text default 'draft' check (status in ('draft','sent','approved','rejected')),
  subtotal numeric(12,2) default 0,
  markup_percent numeric(5,2) default 18,
  total numeric(12,2) default 0,
  notes text,
  created_at timestamptz default now()
);
alter table public.estimates enable row level security;
create policy "Users manage own estimates" on public.estimates for all using (auth.uid() = user_id);

create table public.estimate_items (
  id uuid default uuid_generate_v4() primary key,
  estimate_id uuid references public.estimates on delete cascade not null,
  category text not null,
  description text not null,
  quantity numeric(10,2) default 1,
  unit text default 'ls',
  unit_cost numeric(12,2) default 0,
  labor_cost numeric(12,2) default 0,
  material_cost numeric(12,2) default 0,
  total numeric(12,2) default 0,
  sort_order int default 0
);
alter table public.estimate_items enable row level security;
create policy "Users manage own estimate items" on public.estimate_items for all
  using (exists (select 1 from public.estimates e where e.id = estimate_id and e.user_id = auth.uid()));

-- ============================================================
-- PROJECTS
-- ============================================================
create table public.projects (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  client_name text,
  address text,
  contract_amount numeric(12,2) default 0,
  start_date date,
  target_completion date,
  actual_completion date,
  status text default 'not_started' check (status in ('not_started','permitting','in_progress','punch_list','completed')),
  project_manager text,
  description text,
  budget_total numeric(12,2) default 0,
  budget_spent numeric(12,2) default 0,
  completion_percentage int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.projects enable row level security;
create policy "Users manage own projects" on public.projects for all using (auth.uid() = user_id);
create index on public.projects(user_id, status);

-- ============================================================
-- PROJECT TASKS (SCHEDULE)
-- ============================================================
create table public.project_tasks (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects on delete cascade not null,
  title text not null,
  trade text,
  status text default 'not_started' check (status in ('not_started','in_progress','completed')),
  planned_start date,
  planned_finish date,
  actual_start date,
  actual_finish date,
  assigned_to text,
  notes text,
  sort_order int default 0
);
alter table public.project_tasks enable row level security;
create policy "Users manage own tasks" on public.project_tasks for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

-- ============================================================
-- PROJECT BUDGET ITEMS
-- ============================================================
create table public.project_budget_items (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects on delete cascade not null,
  category text not null,
  trade text,
  budgeted numeric(12,2) default 0,
  actual numeric(12,2) default 0,
  completion_percent int default 0
);
alter table public.project_budget_items enable row level security;
create policy "Users manage own budget items" on public.project_budget_items for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

-- ============================================================
-- SUBCONTRACTORS
-- ============================================================
create table public.subcontractors (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  company_name text not null,
  trade text,
  contact_name text,
  phone text,
  email text,
  insurance_expiration date,
  w9_url text,
  notes text,
  rating numeric(3,1) default 0,
  jobs_completed int default 0,
  on_time_percent int default 0,
  created_at timestamptz default now()
);
alter table public.subcontractors enable row level security;
create policy "Users manage own subcontractors" on public.subcontractors for all using (auth.uid() = user_id);

-- ============================================================
-- VENDORS
-- ============================================================
create table public.vendors (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  category text,
  contact text,
  phone text,
  email text,
  notes text,
  created_at timestamptz default now()
);
alter table public.vendors enable row level security;
create policy "Users manage own vendors" on public.vendors for all using (auth.uid() = user_id);

-- ============================================================
-- PERMITS
-- ============================================================
create table public.permits (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects on delete cascade not null,
  type text not null,
  status text default 'draft' check (status in ('draft','submitted','under_review','approved','denied')),
  permit_number text,
  submission_date date,
  approval_date date,
  expiration_date date,
  notes text
);
alter table public.permits enable row level security;
create policy "Users manage own permits" on public.permits for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

-- ============================================================
-- DAILY LOGS
-- ============================================================
create table public.daily_logs (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects on delete cascade not null,
  date date not null,
  weather text,
  workers_on_site int default 0,
  deliveries text,
  issues text,
  notes text,
  created_at timestamptz default now()
);
alter table public.daily_logs enable row level security;
create policy "Users manage own daily logs" on public.daily_logs for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

-- ============================================================
-- DOCUMENTS
-- ============================================================
create table public.documents (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects on delete cascade,
  user_id uuid references auth.users on delete cascade not null,
  folder text not null,
  name text not null,
  file_url text,
  file_size bigint,
  mime_type text,
  version int default 1,
  created_at timestamptz default now()
);
alter table public.documents enable row level security;
create policy "Users manage own documents" on public.documents for all using (auth.uid() = user_id);

-- ============================================================
-- CHANGE ORDERS
-- ============================================================
create table public.change_orders (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects on delete cascade not null,
  description text not null,
  cost_increase numeric(12,2) default 0,
  cost_decrease numeric(12,2) default 0,
  additional_days int default 0,
  status text default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now()
);
alter table public.change_orders enable row level security;
create policy "Users manage own change orders" on public.change_orders for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

-- ============================================================
-- CLIENT PORTAL USERS
-- ============================================================
create table public.client_portal_users (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects on delete cascade not null,
  email text not null,
  name text,
  portal_token text unique default uuid_generate_v4()::text,
  created_at timestamptz default now()
);
alter table public.client_portal_users enable row level security;
create policy "Users manage own client portal users" on public.client_portal_users for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

-- ============================================================
-- MUNICIPALITIES
-- ============================================================
create table public.municipalities (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  town_name text not null,
  building_dept text,
  inspector_name text,
  phone text,
  email text,
  permit_portal_url text,
  office_hours text,
  notes text
);
alter table public.municipalities enable row level security;
create policy "Users manage own municipalities" on public.municipalities for all using (auth.uid() = user_id);
