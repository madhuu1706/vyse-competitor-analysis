-- VYSE Supabase Schema

create table competitors (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  niche text,
  platforms text[],
  followers jsonb,
  website text,
  instagram text,
  color text default '#7C3AED',
  created_at timestamptz default now()
);

create table ads (
  id uuid default gen_random_uuid() primary key,
  competitor_id uuid references competitors(id) on delete cascade,
  platform text,
  ad_copy text,
  cta text,
  offer text,
  start_date date,
  status text default 'active',
  screenshot_url text,
  created_at timestamptz default now()
);

create table engagement_logs (
  id uuid default gen_random_uuid() primary key,
  competitor_id uuid references competitors(id) on delete cascade,
  avg_likes int,
  avg_views int,
  avg_comments int,
  growth_percent numeric,
  date date default current_date
);

create table content_logs (
  id uuid default gen_random_uuid() primary key,
  competitor_id uuid references competitors(id) on delete cascade,
  type text check (type in ('reel', 'carousel', 'static', 'story')),
  topic text,
  posted_at date,
  engagement int
);

create table outliers (
  id uuid default gen_random_uuid() primary key,
  competitor_id uuid references competitors(id) on delete cascade,
  content_link text,
  platform text,
  views int,
  reason text,
  is_boosted boolean default false,
  posted_at date
);

create table funnels (
  id uuid default gen_random_uuid() primary key,
  competitor_id uuid references competitors(id) on delete cascade,
  steps text[],
  offer text,
  lead_magnet text,
  notes text,
  created_at timestamptz default now()
);

-- Enable RLS (when ready)
-- alter table competitors enable row level security;
