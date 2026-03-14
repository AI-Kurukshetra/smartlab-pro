-- Rollback for 20260314_000002_mvp_core
-- WARNING: destructive rollback, use only in non-production or with approved backup restoration plan.

drop table if exists managed_users;
drop table if exists reports;
drop index if exists idx_test_results_unique_analyte_per_order_specimen;
drop table if exists test_results;
drop table if exists specimen_custody_events;
drop table if exists specimens;
drop table if exists test_orders;
