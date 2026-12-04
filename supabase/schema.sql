-- MuleGuard AI core schema (Supabase Postgres)
-- Apply in Supabase SQL editor / migration. RLS policies must be added per deployment.

create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  created_at timestamptz default now()
);

create table if not exists user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','ml_engineer','fraud_analyst','investigator','viewer')),
  unique(user_id, role)
);

create table if not exists datasets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null,
  version text,
  sampled boolean default false,
  storage_path text,
  notes text,
  status text default 'registered',
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists dataset_profiles (
  id uuid primary key default gen_random_uuid(),
  dataset_id uuid references datasets(id) on delete cascade,
  profile_json jsonb not null,
  created_at timestamptz default now()
);

create table if not exists config_versions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name in ('features','model','linkage','apk','app')),
  version int not null,
  status text not null check (status in ('draft','active','archived')),
  content text not null,
  change_reason text,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists jobs (
  id text primary key,
  type text not null,
  status text not null,
  progress int default 0,
  message text,
  payload jsonb,
  result jsonb,
  triggered_by uuid references auth.users(id),
  started_at timestamptz default now(),
  ended_at timestamptz,
  updated_at timestamptz default now()
);

create table if not exists feature_runs (
  id uuid primary key default gen_random_uuid(),
  dataset_id uuid references datasets(id),
  config_version_id uuid references config_versions(id),
  mode text,
  status text,
  row_count bigint,
  output_path text,
  created_at timestamptz default now()
);

create table if not exists model_versions (
  id uuid primary key default gen_random_uuid(),
  version text unique not null,
  algorithm text,
  dataset_id uuid references datasets(id),
  feature_run_id uuid references feature_runs(id),
  config_version_id uuid references config_versions(id),
  status text check (status in ('candidate','active','archived')),
  metrics jsonb,
  feature_list jsonb,
  artifact_paths jsonb,
  seed int,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists account_scores (
  id uuid primary key default gen_random_uuid(),
  account_id text not null,
  model_version_id uuid references model_versions(id),
  mule_score numeric not null,
  risk_level text not null,
  combined_risk numeric,
  ring_flag boolean default false,
  campaign_id text,
  scored_at timestamptz default now()
);

create table if not exists score_explanations (
  id uuid primary key default gen_random_uuid(),
  account_score_id uuid references account_scores(id) on delete cascade,
  top_reasons jsonb not null
);

create table if not exists apk_analyses (
  sha256 text primary key,
  package_name text,
  version text,
  risk_score numeric,
  risk_level text,
  campaign_fingerprint text,
  certificate jsonb,
  permissions jsonb,
  components jsonb,
  risk_breakdown jsonb,
  status text,
  analyzed_at timestamptz default now()
);

create table if not exists apk_iocs (
  id uuid primary key default gen_random_uuid(),
  sha256 text references apk_analyses(sha256) on delete cascade,
  type text not null,
  value text not null,
  masked_value text,
  first_seen timestamptz default now(),
  last_seen timestamptz default now()
);

create table if not exists linkage_runs (
  id uuid primary key default gen_random_uuid(),
  model_version_id uuid references model_versions(id),
  config_version_id uuid references config_versions(id),
  seed int,
  status text,
  summary jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists campaigns (id text primary key, apk_sha256 text, fingerprint text, created_at timestamptz default now());
create table if not exists devices (id text primary key, synthetic boolean default true, metadata jsonb);
create table if not exists linkages (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references linkage_runs(id) on delete cascade,
  account_id text,
  device_id text references devices(id),
  campaign_id text references campaigns(id),
  apk_sha256 text references apk_analyses(sha256),
  mule_score numeric,
  apk_risk numeric,
  combined_risk numeric,
  ring_id text
);
create table if not exists rings (id text primary key, run_id uuid references linkage_runs(id) on delete cascade, summary jsonb, status text default 'new');

create table if not exists cases (
  id text primary key,
  title text not null,
  status text not null,
  priority text not null,
  assignee uuid references auth.users(id),
  entity_type text,
  entity_id text,
  sla_due timestamptz,
  tags text[] default '{}',
  created_by uuid references auth.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table if not exists case_events (id uuid primary key default gen_random_uuid(), case_id text references cases(id) on delete cascade, actor uuid references auth.users(id), action text, payload jsonb, created_at timestamptz default now());
create table if not exists case_notes (id uuid primary key default gen_random_uuid(), case_id text references cases(id) on delete cascade, author uuid references auth.users(id), body text not null, created_at timestamptz default now());
create table if not exists case_attachments (id uuid primary key default gen_random_uuid(), case_id text references cases(id) on delete cascade, storage_path text not null, filename text, uploaded_by uuid references auth.users(id), created_at timestamptz default now());
create table if not exists label_feedback (id uuid primary key default gen_random_uuid(), case_id text references cases(id), account_id text, decision text, rationale text, created_by uuid references auth.users(id), created_at timestamptz default now());

create table if not exists ai_outputs (id uuid primary key default gen_random_uuid(), entity_type text, entity_id text, prompt_version text, model text, output text, created_by uuid references auth.users(id), created_at timestamptz default now());
create table if not exists notifications (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id), kind text, text text, read boolean default false, created_at timestamptz default now());
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor uuid references auth.users(id),
  actor_role text,
  action text not null,
  entity text,
  entity_id text,
  before jsonb,
  after jsonb,
  ip text,
  created_at timestamptz default now()
);

-- RLS: enable on all tables and add policies based on user_roles + security definer helper functions.
-- Example helper:
-- create function public.has_role(uid uuid, r text) returns boolean language sql security definer as $$
--   select exists(select 1 from user_roles where user_id = uid and role = r);
-- $$;
