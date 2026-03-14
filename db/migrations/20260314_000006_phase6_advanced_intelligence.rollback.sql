-- Rollback: 20260314_000006_phase6_advanced_intelligence
-- Notes: Drops Phase 6 scaffold objects in reverse dependency order.

drop table if exists iot_device_events;
drop table if exists iot_devices;
drop table if exists ai_narrative_drafts;
drop table if exists ai_nlp_suggestions;
drop table if exists ai_predictions;
drop table if exists ai_human_overrides;
drop table if exists ai_anomaly_events;
drop table if exists ai_model_drift_reports;
drop table if exists ai_model_validation_runs;
drop table if exists ai_model_registry;
