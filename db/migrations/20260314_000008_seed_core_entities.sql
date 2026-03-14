-- Migration: 20260314_000008_seed_core_entities
-- Purpose: Seed baseline LIS data for UI CRUD screens across core entities
-- Requirement refs: FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-009

insert into users (id, email, role, mfa_enabled)
values
  ('11111111-1111-1111-1111-111111111112', 'pathologist@smartlab.local', 'pathologist', true),
  ('11111111-1111-1111-1111-111111111113', 'tech@smartlab.local', 'lab_technician', true)
on conflict (email) do nothing;

insert into managed_users (id, email, role, status)
values
  ('11111111-1111-1111-1111-111111111112', 'pathologist@smartlab.local', 'pathologist', 'active'),
  ('11111111-1111-1111-1111-111111111113', 'tech@smartlab.local', 'lab_technician', 'active')
on conflict (email) do nothing;

insert into patients (id, full_name, date_of_birth, medical_record_number)
values
  ('10000000-0000-0000-0000-000000000001', 'Aarav Mehta', '1988-03-12', 'MRN-1001'),
  ('10000000-0000-0000-0000-000000000002', 'Nisha Patel', '1993-11-04', 'MRN-1002')
on conflict (medical_record_number) do nothing;

insert into test_orders (id, patient_id, ordering_physician, priority, panel_code, notes, status)
values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Dr. Sharma', 'routine', 'CMP', 'Seed order one', 'created'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Dr. Iyer', 'urgent', 'CBC', 'Seed order two', 'in_process')
on conflict (id) do nothing;

insert into specimens (id, patient_id, order_id, barcode, specimen_type, collected_at, status)
values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'SP-2026-0001', 'Blood', now() - interval '2 hour', 'received'),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'SP-2026-0002', 'Serum', now() - interval '1 hour', 'in_process')
on conflict (barcode) do nothing;

insert into specimen_custody_events (id, specimen_id, status, noted_by_user_id, noted_at, note)
values
  ('60000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'received', '11111111-1111-1111-1111-111111111113', now() - interval '90 minute', 'Seed custody event'),
  ('60000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'in_process', '11111111-1111-1111-1111-111111111113', now() - interval '30 minute', 'Seed custody event')
on conflict (id) do nothing;

insert into test_results (id, order_id, specimen_id, analyte_code, value, unit, reference_range, entered_by_user_id, entered_at, status)
values
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'GLU', '96', 'mg/dL', '70-110', '11111111-1111-1111-1111-111111111113', now() - interval '50 minute', 'approved'),
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'WBC', '13.2', '10^9/L', '4.5-11.0', '11111111-1111-1111-1111-111111111113', now() - interval '25 minute', 'pending_approval')
on conflict (id) do nothing;

insert into reports (id, order_id, patient_id, generated_at, status, summary)
values
  ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', now() - interval '15 minute', 'released', 'Seeded report for order one'),
  ('50000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', now() - interval '10 minute', 'draft', 'Seeded report for order two')
on conflict (id) do nothing;

insert into audit_logs (event_id, occurred_at, actor_user_id, actor_role, action_type, entity_type, entity_id, correlation_id)
values
  ('70000000-0000-0000-0000-000000000001', now() - interval '8 minute', '11111111-1111-1111-1111-111111111111', 'lab_admin', 'seed.create', 'patient', '10000000-0000-0000-0000-000000000001', 'seed-correlation-001'),
  ('70000000-0000-0000-0000-000000000002', now() - interval '7 minute', '11111111-1111-1111-1111-111111111111', 'lab_admin', 'seed.create', 'order', '20000000-0000-0000-0000-000000000001', 'seed-correlation-002')
on conflict (event_id) do nothing;
