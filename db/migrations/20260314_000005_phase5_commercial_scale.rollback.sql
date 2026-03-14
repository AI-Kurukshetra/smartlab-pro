-- Rollback: 20260314_000005_phase5_commercial_scale
-- Notes: Drops Phase 5 scaffold objects in reverse dependency order.

drop table if exists patient_portal_releases;
drop table if exists analytics_snapshots;
drop table if exists billing_claims;
drop table if exists billing_invoice_line_items;
drop table if exists billing_invoices;
drop table if exists billing_cpt_mappings;
drop table if exists inventory_movements;
drop table if exists inventory_items;
drop table if exists site_configurations;
drop table if exists lab_sites;
