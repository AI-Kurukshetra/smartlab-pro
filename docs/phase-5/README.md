# Phase 5 Implementation (Commercial and Multi-Site Scale)

This folder documents implemented Phase 5 scope from `PLAN.md`.

## Implemented Capabilities
1. Inventory and reagent management with low-stock and near-expiry alerts.
2. Billing baseline with CPT mappings, invoice generation, and claim submission pipeline starter.
3. Multi-location site management and site-level configuration controls.
4. Enterprise analytics dashboard with operational, adoption, quality, and business metrics.
5. Patient portal release workflow with controlled scheduling and publish gating.

## New API Endpoints
1. `GET/POST /api/v1/inventory/items`
2. `PATCH /api/v1/inventory/items/{id}/stock`
3. `GET /api/v1/inventory/alerts`
4. `GET/POST /api/v1/billing/cpt-mappings`
5. `GET/POST /api/v1/billing/invoices`
6. `GET/POST /api/v1/billing/claims`
7. `PATCH /api/v1/billing/claims/{id}/submit`
8. `GET/POST /api/v1/sites`
9. `GET/PATCH /api/v1/sites/{id}/config`
10. `GET /api/v1/analytics/dashboard`
11. `GET/POST /api/v1/patient-portal/releases`
12. `PATCH /api/v1/patient-portal/releases/{id}/publish`

## UI Coverage
Phase 5 action panels were added to the SmartLab console for all the above APIs.

## Notes
1. Phase 5 service implementations currently use in-memory stores for rapid iteration.
2. Persistence scaffolding is included in `db/migrations/20260314_000005_phase5_commercial_scale.sql`.
