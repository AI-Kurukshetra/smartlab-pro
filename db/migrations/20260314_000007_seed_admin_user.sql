-- Migration: 20260314_000007_seed_admin_user
-- Purpose: Seed one default SmartLab operator for initial login experience
-- Requirement refs: FR-009, FR-004

insert into users (id, email, role, mfa_enabled)
values (
  '11111111-1111-1111-1111-111111111111',
  'admin@smartlab.local',
  'lab_admin',
  true
)
on conflict (email) do nothing;

insert into managed_users (id, email, role, status)
values (
  '11111111-1111-1111-1111-111111111111',
  'admin@smartlab.local',
  'lab_admin',
  'active'
)
on conflict (email) do nothing;
