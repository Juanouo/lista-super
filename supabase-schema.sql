-- Saved lists table
create table public.saved_lists (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  item_count int not null,
  items      jsonb not null  -- ActiveItem[]
);

create index saved_lists_created_at_idx on public.saved_lists (created_at desc);

alter table public.saved_lists enable row level security;
create policy "allow all for anon" on public.saved_lists
  for all to anon using (true) with check (true);

-- Master list table (single-row)
create table public.master_list (
  id         int primary key default 1,
  updated_at timestamptz not null default now(),
  sections   jsonb not null  -- ParsedList (Section[])
);

-- Monthly chores checklist
create table public.monthly_chores (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  position   int not null default 0,
  created_at timestamptz not null default now()
);

-- One row per chore per month it was done (month = 'YYYY-MM' in America/Santiago)
create table public.monthly_chore_checks (
  chore_id uuid not null references public.monthly_chores(id) on delete cascade,
  month    text not null,
  done_at  timestamptz not null default now(),
  primary key (chore_id, month)
);

alter table public.monthly_chores enable row level security;
create policy "allow all for anon" on public.monthly_chores
  for all to anon using (true) with check (true);
alter table public.monthly_chore_checks enable row level security;
create policy "allow all for anon" on public.monthly_chore_checks
  for all to anon using (true) with check (true);

alter publication supabase_realtime add table public.monthly_chores;
alter publication supabase_realtime add table public.monthly_chore_checks;

insert into public.monthly_chores (name, position) values
  ('Arriendo', 0),
  ('Gastos Comunes', 1),
  ('Tarjeta de crédito', 2),
  ('Elsa', 3),
  ('Elsa contribuciones', 4),
  ('Cuentas (luz, agua, entel)', 5);
