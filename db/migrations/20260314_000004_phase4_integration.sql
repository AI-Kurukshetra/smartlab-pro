-- Migration: 20260314_000004_phase4_integration
-- Purpose: Phase 4 interoperability schema scaffolding (FHIR sync, instrument/reference lab interfaces, notification delivery tracking)
-- Requirement refs: FR-010, FR-012, FR-013, FR-014

create table if not exists integration_connectors (
  id uuid primary key,
  name text not null,
  type text not null,
  vendor text not null,
  status text not null,
  created_at timestamptz not null
);

create table if not exists interface_messages (
  id uuid primary key,
  interface_type text not null,
  direction text not null,
  correlation_id text not null,
  payload jsonb not null,
  status text not null,
  attempt_count int not null,
  error text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists fhir_sync_records (
  id uuid primary key,
  resource_type text not null,
  internal_id text not null,
  external_id text not null,
  direction text not null,
  status text not null,
  message_id uuid not null references interface_messages(id),
  synced_at timestamptz not null
);

create table if not exists reference_lab_sendouts (
  id uuid primary key,
  order_id uuid not null references test_orders(id),
  specimen_id uuid not null references specimens(id),
  reference_lab text not null,
  external_order_id text not null,
  status text not null,
  result_summary text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists notification_deliveries (
  id uuid primary key,
  channel text not null,
  provider text not null,
  target text not null,
  message text not null,
  status text not null,
  delivered boolean not null,
  delivered_at timestamptz,
  failure_reason text,
  related_entity_type text not null,
  related_entity_id text not null,
  created_at timestamptz not null
);

create index if not exists idx_interface_messages_status on interface_messages (status);
create index if not exists idx_interface_messages_type on interface_messages (interface_type);
create index if not exists idx_notification_deliveries_status on notification_deliveries (status);
