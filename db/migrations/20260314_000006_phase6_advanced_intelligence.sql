-- Migration: 20260314_000006_phase6_advanced_intelligence
-- Purpose: Phase 6 schema scaffolding for AI inference/governance and IoT fleet orchestration
-- Requirement refs: FR-022, FR-023, FR-024, FR-025, FR-026

create table if not exists ai_model_registry (
  id uuid primary key,
  name text not null,
  purpose text not null,
  version text not null,
  status text not null,
  validation_score numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists ai_model_validation_runs (
  id uuid primary key,
  model_id uuid not null references ai_model_registry(id),
  validation_score numeric not null,
  passed boolean not null,
  run_at timestamptz not null default now(),
  notes text
);

create table if not exists ai_model_drift_reports (
  id uuid primary key,
  model_id uuid not null references ai_model_registry(id),
  drift_score numeric not null,
  threshold numeric not null,
  drifted boolean not null,
  generated_at timestamptz not null default now()
);

create table if not exists ai_anomaly_events (
  id uuid primary key,
  result_id uuid not null references test_results(id),
  severity text not null,
  reason text not null,
  score numeric not null,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists ai_human_overrides (
  id uuid primary key,
  anomaly_id uuid not null references ai_anomaly_events(id),
  actor_user_id uuid not null,
  decision text not null,
  rationale text not null,
  created_at timestamptz not null default now()
);

create table if not exists ai_predictions (
  id uuid primary key,
  model_purpose text not null,
  target_type text not null,
  target_id text not null,
  horizon_days int not null,
  value numeric not null,
  confidence numeric not null,
  generated_at timestamptz not null default now()
);

create table if not exists ai_nlp_suggestions (
  id uuid primary key,
  report_id uuid not null references reports(id),
  summary text not null,
  suggested_codes jsonb not null,
  generated_at timestamptz not null default now()
);

create table if not exists ai_narrative_drafts (
  id uuid primary key,
  report_id uuid not null references reports(id),
  tone text not null,
  draft_text text not null,
  generated_at timestamptz not null default now()
);

create table if not exists iot_devices (
  id uuid primary key,
  site_id uuid not null references lab_sites(id),
  name text not null,
  type text not null,
  firmware_version text not null,
  status text not null,
  last_heartbeat_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists iot_device_events (
  id uuid primary key,
  device_id uuid not null references iot_devices(id),
  event_type text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_model_registry_purpose on ai_model_registry (purpose);
create index if not exists idx_ai_anomaly_events_result on ai_anomaly_events (result_id);
create index if not exists idx_ai_predictions_target on ai_predictions (target_type, target_id);
create index if not exists idx_iot_devices_site on iot_devices (site_id);
create index if not exists idx_iot_device_events_device on iot_device_events (device_id);
