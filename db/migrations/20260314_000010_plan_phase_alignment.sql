-- Migration: 20260314_000010_plan_phase_alignment
-- Purpose: Add schema support for plan phases B-E (instruments, report templates, MFA, reference ranges, compliance)
-- Requirement refs: FR-006, FR-010, FR-012, NFR-SEC-002, NFR-REL-004

create table if not exists instruments (
  id uuid primary key,
  code text not null unique,
  name text not null,
  department text not null,
  model text not null,
  vendor text not null,
  status text not null default 'active',
  bidirectional boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists report_templates (
  id text primary key,
  name text not null,
  content text not null,
  active boolean not null default true,
  system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists analyte_reference_ranges (
  analyte_code text primary key,
  display_name text not null,
  unit text not null,
  reference_range text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists user_mfa_factors (
  user_id uuid primary key references users(id) on delete cascade,
  method text not null default 'totp',
  secret text not null,
  label text not null default 'TOTP',
  enabled_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists mfa_login_challenges (
  token uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  challenge_type text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists compliance_control_checks (
  id text primary key,
  control_name text not null,
  framework text not null,
  owner_role text not null,
  enabled boolean not null default true,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into report_templates (id, name, content, active, system)
values
  ('standard', 'Standard', '{{patientLine}}\n{{orderLine}}\nResults:\n{{resultLines}}', true, true),
  ('detailed', 'Detailed', 'SmartLab Pro Clinical Report\n{{patientLine}}\n{{orderLine}}\nGenerated: {{generatedAt}}\nResult Details:\n{{resultLines}}\nDisclaimer: Results should be interpreted in clinical context.', true, true)
on conflict (id) do nothing;

insert into analyte_reference_ranges (analyte_code, display_name, unit, reference_range)
values
  ('GLU', 'Glucose', 'mg/dL', '70-110'),
  ('WBC', 'White Blood Cell', '10^9/L', '4.5-11.0'),
  ('HGB', 'Hemoglobin', 'g/dL', '12-16'),
  ('PLT', 'Platelets', '10^9/L', '150-450'),
  ('CRP', 'C-Reactive Protein', 'mg/L', '0-5')
on conflict (analyte_code) do nothing;

insert into compliance_control_checks (id, control_name, framework, owner_role, enabled, last_reviewed_at)
values
  ('clia-audit-retention', 'Audit retention policy review', 'CLIA', 'compliance_officer', true, now()),
  ('cap-critical-alerting', 'Critical result alert acknowledgement controls', 'CAP', 'pathologist', true, now()),
  ('iso-mfa-enforcement', 'MFA enforcement for privileged roles', 'ISO 15189', 'lab_admin', true, now())
on conflict (id) do nothing;