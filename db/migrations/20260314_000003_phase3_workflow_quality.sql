-- Migration: 20260314_000003_phase3_workflow_quality
-- Purpose: Phase 3 schema scaffolding for approvals, QC, alerts, workflows, batches, and temperature monitoring
-- Requirement refs: FR-008, FR-009, FR-011, FR-012, FR-021, FR-020

create table if not exists result_approvals (
  id uuid primary key,
  result_id uuid not null references test_results(id),
  level int not null,
  approved_by_user_id uuid not null,
  approved_at timestamptz not null
);

create table if not exists quality_control_measurements (
  id uuid primary key,
  analyte_code text not null,
  value numeric not null,
  lower_limit numeric not null,
  upper_limit numeric not null,
  measured_at timestamptz not null,
  instrument_id text,
  in_control boolean not null
);

create table if not exists alerts (
  id uuid primary key,
  result_id uuid not null references test_results(id),
  patient_id uuid not null references patients(id),
  message text not null,
  severity text not null,
  status text not null,
  escalation_level int not null,
  created_at timestamptz not null,
  acknowledged_at timestamptz,
  acknowledged_by_user_id uuid
);

create table if not exists workflow_definitions (
  id uuid primary key,
  name text not null,
  department text not null,
  test_type text not null,
  stages jsonb not null,
  enabled boolean not null,
  created_at timestamptz not null
);

create table if not exists workflow_runs (
  id uuid primary key,
  workflow_id uuid not null references workflow_definitions(id),
  order_id uuid not null references test_orders(id),
  current_stage text not null,
  status text not null,
  started_at timestamptz not null,
  completed_at timestamptz
);

create table if not exists batch_worklists (
  id uuid primary key,
  created_at timestamptz not null,
  criteria jsonb not null,
  order_ids jsonb not null
);

create table if not exists temperature_readings (
  id uuid primary key,
  equipment_id text not null,
  location text not null,
  celsius numeric not null,
  min_celsius numeric not null,
  max_celsius numeric not null,
  recorded_at timestamptz not null,
  in_range boolean not null
);

create table if not exists report_distributions (
  id uuid primary key,
  report_id uuid not null references reports(id),
  channel text not null,
  target text not null,
  delivered_at timestamptz not null
);
