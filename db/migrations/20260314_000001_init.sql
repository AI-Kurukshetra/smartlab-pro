-- Migration: 20260314_000001_init
-- Purpose: Phase 1 baseline schema for auth, patients, and audit
-- Requirement refs: FR-001, FR-006, FR-007, NFR-002, NFR-003

create table if not exists users (
  id uuid primary key,
  email text not null unique,
  role text not null,
  mfa_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists patients (
  id uuid primary key,
  full_name text not null,
  date_of_birth date not null,
  medical_record_number text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists audit_logs (
  event_id uuid primary key,
  occurred_at timestamptz not null,
  actor_user_id uuid not null,
  actor_role text not null,
  action_type text not null,
  entity_type text not null,
  entity_id text not null,
  correlation_id text not null,
  before_snapshot jsonb,
  after_snapshot jsonb
);

create index if not exists idx_audit_logs_occurred_at on audit_logs (occurred_at desc);
create index if not exists idx_audit_logs_entity on audit_logs (entity_type, entity_id);
