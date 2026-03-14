-- Rollback: 20260314_000009_remaining_srs_features
-- Purpose: Remove remaining SRS feature tables and seeded rows

delete from genomics_runs where id = '89000000-0000-0000-0000-000000000001';
delete from digital_twin_runs where id = '88000000-0000-0000-0000-000000000001';
delete from rpa_jobs where id = '87000000-0000-0000-0000-000000000001';
delete from voice_command_logs where id = '86000000-0000-0000-0000-000000000001';
delete from blockchain_ledger_entries where id = '85000000-0000-0000-0000-000000000001';
delete from visualization_views where id = '84000000-0000-0000-0000-000000000001';
delete from collaboration_threads where id = '83000000-0000-0000-0000-000000000001';
delete from maintenance_schedules where id = '82000000-0000-0000-0000-000000000001';
delete from documents where id = '81000000-0000-0000-0000-000000000001';

drop table if exists genomics_runs;
drop table if exists digital_twin_runs;
drop table if exists rpa_jobs;
drop table if exists voice_command_logs;
drop table if exists blockchain_ledger_entries;
drop table if exists visualization_views;
drop table if exists collaboration_threads;
drop table if exists maintenance_schedules;
drop table if exists documents;
