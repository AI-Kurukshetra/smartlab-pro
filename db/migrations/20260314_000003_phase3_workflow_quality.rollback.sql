-- Rollback for 20260314_000003_phase3_workflow_quality
-- WARNING: destructive rollback, use only in non-production or with approved backup restoration plan.

drop table if exists report_distributions;
drop table if exists temperature_readings;
drop table if exists batch_worklists;
drop table if exists workflow_runs;
drop table if exists workflow_definitions;
drop table if exists alerts;
drop table if exists quality_control_measurements;
drop table if exists result_approvals;
