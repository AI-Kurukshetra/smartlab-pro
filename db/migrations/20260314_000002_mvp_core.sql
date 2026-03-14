-- Migration: 20260314_000002_mvp_core
-- Purpose: Phase 2 MVP schema extensions for specimens, orders, results, reports, and user management baseline
-- Requirement refs: FR-002, FR-003, FR-004, FR-005, FR-006

create table if not exists test_orders (
  id uuid primary key,
  patient_id uuid not null references patients(id),
  ordering_physician text not null,
  priority text not null,
  panel_code text not null,
  notes text,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists specimens (
  id uuid primary key,
  patient_id uuid not null references patients(id),
  order_id uuid not null references test_orders(id),
  barcode text not null unique,
  specimen_type text not null,
  collected_at timestamptz not null,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists specimen_custody_events (
  id uuid primary key,
  specimen_id uuid not null references specimens(id),
  status text not null,
  noted_by_user_id uuid not null,
  noted_at timestamptz not null,
  note text
);

create table if not exists test_results (
  id uuid primary key,
  order_id uuid not null references test_orders(id),
  specimen_id uuid not null references specimens(id),
  analyte_code text not null,
  value text not null,
  unit text,
  reference_range text,
  entered_by_user_id uuid not null,
  entered_at timestamptz not null,
  status text not null
);

create unique index if not exists idx_test_results_unique_analyte_per_order_specimen
  on test_results (order_id, specimen_id, analyte_code);

create table if not exists reports (
  id uuid primary key,
  order_id uuid not null references test_orders(id),
  patient_id uuid not null references patients(id),
  generated_at timestamptz not null,
  status text not null,
  summary text not null
);

create table if not exists managed_users (
  id uuid primary key,
  email text not null unique,
  role text not null,
  status text not null,
  created_at timestamptz not null default now()
);
