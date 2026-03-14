# Scope and Roadmap

## Product Scope by Release

### MVP (Phase 2 target)
In scope:
1. Patient registration and demographic management
2. Specimen registration/tracking with barcode or QR identifiers
3. Basic test order creation and management
4. Manual result entry
5. Simple report generation
6. User management (admin + role baseline)
7. Audit logging

Out of scope for MVP:
1. Instrument bidirectional integration
2. HL7 FHIR EHR integration
3. Billing and claims
4. Inventory/reagent lifecycle management
5. Advanced AI modules

### Release 1 (Phases 3-4 target)
In scope:
1. Result validation approvals and QC dashboard
2. Critical value alerting and escalation
3. Workflow engine by department/test type
4. Initial instrument integration adapter(s)
5. HL7 FHIR integration baseline
6. Reference lab send-out integration

### Release 2 (Phases 5-6 target)
In scope:
1. Inventory and billing foundations
2. Multi-location support and control plane
3. Expanded analytics and patient portal integration
4. Advanced intelligence modules (AI/NLP/predictive)

## Roadmap Timeline (Target)
1. Week 1-2: Phase 0 (inception and alignment)
2. Week 3-5: Phase 1 (platform foundation)
3. Week 6-11: Phase 2 (MVP core)
4. Week 12-16: Phase 3 (clinical workflow + QC)
5. Week 17-21: Phase 4 (interoperability)
6. Week 22-26: Phase 5 (commercial + multi-site)
7. Post Week 26: Phase 6 (advanced intelligence)

## Prioritization Rules
1. Compliance and patient safety features take precedence over convenience features.
2. Requirements blocking MVP or interoperability milestones are prioritized over innovation features.
3. Features that increase operational reliability (auditability, alerts, observability) are treated as release gates.

## Go/No-Go Criteria per Major Release

### MVP Go/No-Go
1. All MVP FRs (FR-001 to FR-007) accepted in UAT
2. No critical security/compliance defects open
3. Baseline KPI instrumentation active

### Release 1 Go/No-Go
1. Critical alerts and QC workflows validated end-to-end
2. At least one EHR pathway and one instrument path pass integration tests
3. Failed-message retry and observability runbooks available

### Release 2 Go/No-Go
1. Multi-site authorization and data-boundary tests pass
2. Billing/inventory baseline accepted by pilot customers
3. Scale and deployment resilience targets met
