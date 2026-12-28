-- DUS portals: campaigns, volunteer registration, patient stories, documents.
-- Idempotent: safe to run more than once in the Supabase SQL editor.

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  location text,
  campaign_date date,
  end_date date,
  status text not null default 'upcoming' check (status in ('upcoming','ongoing','completed')),
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  address text,
  occupation text,
  skills text,
  availability text,
  message text,
  status text not null default 'new' check (status in ('new','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.patient_stories (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  title text,
  story text,
  video_url text,
  image_url text,
  surgery_type text,
  hospital text,
  story_date date,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'organisation' check (category in ('organisation','licences','reports')),
  file_url text,
  description text,
  doc_date date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.campaigns enable row level security;
alter table public.volunteers enable row level security;
alter table public.patient_stories enable row level security;
alter table public.documents enable row level security;

grant select on public.campaigns, public.patient_stories, public.documents to anon, authenticated;
grant insert on public.volunteers to anon, authenticated;
grant select, insert, update, delete on public.campaigns, public.volunteers, public.patient_stories, public.documents to authenticated;
grant all on public.campaigns, public.volunteers, public.patient_stories, public.documents to service_role;

drop policy if exists "Public reads campaigns" on public.campaigns;
create policy "Public reads campaigns" on public.campaigns
  for select to anon, authenticated using (true);
drop policy if exists "Admin manages campaigns" on public.campaigns;
create policy "Admin manages campaigns" on public.campaigns
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Public registers as volunteer" on public.volunteers;
create policy "Public registers as volunteer" on public.volunteers
  for insert to anon, authenticated with check (true);
drop policy if exists "Admin manages volunteers" on public.volunteers;
create policy "Admin manages volunteers" on public.volunteers
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Public reads published stories" on public.patient_stories;
create policy "Public reads published stories" on public.patient_stories
  for select to anon using (published = true);
drop policy if exists "Signed-in reads stories" on public.patient_stories;
create policy "Signed-in reads stories" on public.patient_stories
  for select to authenticated using (published = true or public.has_role(auth.uid(), 'admin'));
drop policy if exists "Admin manages stories" on public.patient_stories;
create policy "Admin manages stories" on public.patient_stories
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Public reads documents" on public.documents;
create policy "Public reads documents" on public.documents
  for select to anon, authenticated using (true);
drop policy if exists "Admin manages documents" on public.documents;
create policy "Admin manages documents" on public.documents
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
