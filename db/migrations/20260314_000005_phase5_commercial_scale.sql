-- Migration: 20260314_000005_phase5_commercial_scale
-- Purpose: Phase 5 schema scaffolding for inventory, billing, multi-site controls, analytics snapshots, and patient portal release governance
-- Requirement refs: FR-015, FR-016, FR-017, FR-018, FR-019

create table if not exists lab_sites (
  id uuid primary key,
  code text not null unique,
  name text not null,
  timezone text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists site_configurations (
  site_id uuid primary key references lab_sites(id),
  portal_release_delay_hours int not null default 24,
  critical_result_requires_manual_release boolean not null default true,
  default_report_channel text not null default 'email',
  updated_at timestamptz not null default now()
);

create table if not exists inventory_items (
  id uuid primary key,
  sku text not null,
  name text not null,
  category text not null,
  site_id uuid not null references lab_sites(id),
  quantity_on_hand numeric not null,
  reorder_level numeric not null,
  lot_number text,
  expires_on date,
  vendor text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (sku, site_id)
);

create table if not exists inventory_movements (
  id uuid primary key,
  inventory_item_id uuid not null references inventory_items(id),
  delta numeric not null,
  reason text not null,
  occurred_at timestamptz not null default now(),
  actor_user_id uuid
);

create table if not exists billing_cpt_mappings (
  id uuid primary key,
  test_code text not null unique,
  cpt_code text not null,
  description text not null,
  unit_price numeric not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists billing_invoices (
  id uuid primary key,
  order_id uuid not null references test_orders(id),
  patient_id uuid not null references patients(id),
  site_id uuid not null references lab_sites(id),
  total_amount numeric not null,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists billing_invoice_line_items (
  id uuid primary key,
  invoice_id uuid not null references billing_invoices(id),
  test_code text not null,
  cpt_code text not null,
  description text not null,
  amount numeric not null
);

create table if not exists billing_claims (
  id uuid primary key,
  invoice_id uuid not null references billing_invoices(id),
  payer text not null,
  status text not null,
  submitted_at timestamptz,
  adjudicated_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists analytics_snapshots (
  id uuid primary key,
  site_id uuid references lab_sites(id),
  metric_type text not null,
  payload jsonb not null,
  generated_at timestamptz not null default now()
);

create table if not exists patient_portal_releases (
  id uuid primary key,
  report_id uuid not null references reports(id),
  patient_id uuid not null references patients(id),
  site_id uuid not null references lab_sites(id),
  status text not null,
  release_at timestamptz not null,
  blocked_reason text,
  clinical_review_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inventory_items_site on inventory_items (site_id);
create index if not exists idx_inventory_items_expiry on inventory_items (expires_on);
create index if not exists idx_billing_invoices_site on billing_invoices (site_id);
create index if not exists idx_billing_claims_status on billing_claims (status);
create index if not exists idx_portal_releases_status on patient_portal_releases (status);
