-- Rollback for 20260314_000004_phase4_integration
-- WARNING: destructive rollback, use only in non-production or with approved backup restoration plan.

drop index if exists idx_notification_deliveries_status;
drop index if exists idx_interface_messages_type;
drop index if exists idx_interface_messages_status;
drop table if exists notification_deliveries;
drop table if exists reference_lab_sendouts;
drop table if exists fhir_sync_records;
drop table if exists interface_messages;
drop table if exists integration_connectors;
