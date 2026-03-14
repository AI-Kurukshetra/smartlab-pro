-- Migration: 20260314_000009_remaining_srs_features
-- Purpose: Add storage for remaining SRS features (documents, maintenance, collaboration, blockchain, voice, rpa, digital twin, genomics, visualizations)
-- Requirement refs: FR-018, FR-020, AF-004, AF-006, AF-007, AF-010, AF-011, AF-012, AF-013

create table if not exists documents (
  id uuid primary key,
  title text not null,
  category text not null,
  version text not null,
  status text not null,
  file_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists maintenance_schedules (
  id uuid primary key,
  equipment_id text not null,
  equipment_name text not null,
  frequency_days int not null,
  last_service_at timestamptz,
  next_due_at timestamptz not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists collaboration_threads (
  id uuid primary key,
  name text not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists visualization_views (
  id uuid primary key,
  name text not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists blockchain_ledger_entries (
  id uuid primary key,
  name text not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists voice_command_logs (
  id uuid primary key,
  name text not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rpa_jobs (
  id uuid primary key,
  name text not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists digital_twin_runs (
  id uuid primary key,
  name text not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists genomics_runs (
  id uuid primary key,
  name text not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into documents (id, title, category, version, status, file_url)
values ('81000000-0000-0000-0000-000000000001', 'SOP - Sample Reception', 'SOP', 'v1.0', 'active', '/docs/sop-sample-reception.pdf')
on conflict (id) do nothing;

insert into maintenance_schedules (id, equipment_id, equipment_name, frequency_days, last_service_at, next_due_at, status, notes)
values ('82000000-0000-0000-0000-000000000001', 'EQ-001', 'Chemistry Analyzer A', 30, now(), now() + interval '30 day', 'scheduled', 'Monthly preventive maintenance')
on conflict (id) do nothing;

insert into collaboration_threads (id, name, status, notes)
values ('83000000-0000-0000-0000-000000000001', 'Chemistry Shift Handover', 'active', 'Daily coordination channel')
on conflict (id) do nothing;

insert into visualization_views (id, name, status, notes)
values ('84000000-0000-0000-0000-000000000001', '3D Throughput Trend', 'active', 'Interactive trend baseline')
on conflict (id) do nothing;

insert into blockchain_ledger_entries (id, name, status, notes)
values ('85000000-0000-0000-0000-000000000001', 'Result Chain Segment A', 'active', 'Seed blockchain integrity segment')
on conflict (id) do nothing;

insert into voice_command_logs (id, name, status, notes)
values ('86000000-0000-0000-0000-000000000001', 'Approve result 40000001', 'completed', 'Recognized command and executed')
on conflict (id) do nothing;

insert into rpa_jobs (id, name, status, notes)
values ('87000000-0000-0000-0000-000000000001', 'Auto distribute released reports', 'active', 'Runs every 15 minutes')
on conflict (id) do nothing;

insert into digital_twin_runs (id, name, status, notes)
values ('88000000-0000-0000-0000-000000000001', 'Chemistry workload simulation', 'active', 'Seed simulation scenario')
on conflict (id) do nothing;

insert into genomics_runs (id, name, status, notes)
values ('89000000-0000-0000-0000-000000000001', 'Variant pipeline run 001', 'active', 'Seed genomics processing run')
on conflict (id) do nothing;
