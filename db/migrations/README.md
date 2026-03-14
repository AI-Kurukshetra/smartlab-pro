# Database Migrations

Migration source of truth lives in this folder and is applied via Supabase MCP.

## Naming
Use UTC timestamp prefixes:
- `YYYYMMDD_HHMMSS_description.sql`

## Rules
1. Every forward migration should have a paired rollback file when feasible.
2. Migrations are immutable after merging.
3. Schema changes should reference requirement IDs (FR/NFR tags).
4. Destructive changes require explicit migration ADR and data-backup plan.

## Current Files
1. `20260314_000001_init.sql` - Phase 1 baseline core tables
2. `20260314_000001_init.rollback.sql` - Phase 1 rollback guidance
3. `20260314_000002_mvp_core.sql` - Phase 2 MVP core entities
4. `20260314_000002_mvp_core.rollback.sql` - Phase 2 rollback guidance
5. `20260314_000003_phase3_workflow_quality.sql` - Phase 3 QC/workflow/alert entities
6. `20260314_000003_phase3_workflow_quality.rollback.sql` - Phase 3 rollback guidance
7. `20260314_000004_phase4_integration.sql` - Phase 4 interoperability and interface entities
8. `20260314_000004_phase4_integration.rollback.sql` - Phase 4 rollback guidance
9. `20260314_000005_phase5_commercial_scale.sql` - Phase 5 inventory/billing/multi-site/portal/analytics entities
10. `20260314_000005_phase5_commercial_scale.rollback.sql` - Phase 5 rollback guidance
11. `20260314_000006_phase6_advanced_intelligence.sql` - Phase 6 AI/IoT/governance entities
12. `20260314_000006_phase6_advanced_intelligence.rollback.sql` - Phase 6 rollback guidance
13. `20260314_000007_seed_admin_user.sql` - Seed default admin/operator user
14. `20260314_000007_seed_admin_user.rollback.sql` - Remove seeded admin/operator user
15. 20260314_000008_seed_core_entities.sql - Seed baseline core entities for CRUD UI
16. 20260314_000008_seed_core_entities.rollback.sql - Remove baseline core entity seed data
17. 20260314_000009_remaining_srs_features.sql - Add remaining SRS feature tables and seeds
18. 20260314_000009_remaining_srs_features.rollback.sql - Roll back remaining SRS feature tables and seeds


19. 20260314_000010_plan_phase_alignment.sql - Add instruments/templates/MFA/reference-range/compliance schema
20. 20260314_000010_plan_phase_alignment.rollback.sql - Roll back plan phase alignment schema
