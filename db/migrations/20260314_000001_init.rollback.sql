-- Rollback for 20260314_000001_init
-- WARNING: destructive rollback, use only in non-production or with approved backup restoration plan.

drop table if exists audit_logs;
drop table if exists patients;
drop table if exists users;
