# SmartLab Pro

SmartLab Pro is a next-generation Laboratory Information System (LIS) built with Next.js and TypeScript.

## Current Status
1. Phase 0 complete: planning and architecture artifacts in `docs/phase-0` and `docs/adr`.
2. Phase 1 complete: platform foundation scaffold (auth, API conventions, audit, observability, migrations, CI).
3. Phase 2 complete: MVP LIS core APIs for patients, specimens, orders, results, reports, users, and audit visibility.
4. Phase 3 complete: result approvals, QC dashboards, critical alerting, workflows, batches, temperature monitoring, and report distribution tracking.
5. Phase 4 complete: interoperability layer (FHIR sync, instrument import, reference lab sendouts, interface monitoring/retry/dead-letter, notification delivery tracking) with UI coverage.
6. Phase 5 complete: inventory/reagent management, billing baseline, multi-site controls, expanded analytics, and patient portal release workflows.
7. Phase 6 complete: AI anomaly/prediction/NLP/narrative modules, IoT fleet orchestration, and AI governance workflows.
8. Supabase database is managed via MCP migrations.

## Commands
```bash
npm run dev
npm run lint
npm run typecheck
npm run check
npm run build
```

## API v1 Highlights
1. Core LIS: `/api/v1/patients`, `/api/v1/specimens`, `/api/v1/orders`, `/api/v1/results`, `/api/v1/reports`, `/api/v1/users`
2. Quality/Workflow: `/api/v1/qc/*`, `/api/v1/alerts*`, `/api/v1/workflows/*`, `/api/v1/batches/worklists`, `/api/v1/equipment/temperature`
3. Interoperability: `/api/v1/integration/*`, `/api/v1/notifications/deliveries`
4. Commercial + Scale: `/api/v1/inventory/*`, `/api/v1/billing/*`, `/api/v1/sites/*`, `/api/v1/analytics/dashboard`, `/api/v1/patient-portal/*`
5. Advanced Intelligence: `/api/v1/ai/*`, `/api/v1/iot/*`
6. Platform: `/api/v1/health`, `/api/v1/auth/session`, `/api/v1/audit/events`, `/api/v1/admin/metrics`

Protected endpoints require header `x-smartlab-session` containing base64 JSON session payload.

## Documentation
1. SRS source: `SRS-README.md`
2. Master implementation plan: `PLAN.md`
3. Supabase MCP workflow: `docs/supabase-setup.md`
4. Phase 0 deliverables: `docs/phase-0`
5. Phase 1 deliverables: `docs/phase-1`
6. Phase 2 deliverables: `docs/phase-2`
7. Phase 3 deliverables: `docs/phase-3`
8. Phase 4 deliverables: `docs/phase-4`
9. Phase 5 deliverables: `docs/phase-5`
10. Phase 6 deliverables: `docs/phase-6`
11. Architecture decision records: `docs/adr`
12. Migration conventions: `db/migrations/README.md`
