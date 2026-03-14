# Requirements Traceability Matrix (RTM)

Source: `SRS-README.md`

## Functional Requirements (MVP + Core)

| Req ID | Requirement | Priority | Phase Target | Backlog IDs | Acceptance Summary |
|---|---|---|---|---|---|
| FR-001 | Patient registration and demographics management | Must-have (MVP) | Phase 2 | EPIC-PATIENT, FEAT-PATIENT-REG, STORY-PATIENT-001 | Patient record can be created, validated, and retrieved with role controls |
| FR-002 | Sample registration and tracking with chain of custody | Must-have (MVP) | Phase 2 | EPIC-SPECIMEN, FEAT-SPECIMEN-LIFECYCLE, STORY-SPEC-001 | Specimen receives unique barcode/QR and status transitions are auditable |
| FR-003 | Basic test order management | Must-have (MVP) | Phase 2 | EPIC-ORDER, FEAT-ORDER-BASIC, STORY-ORDER-001 | Order can be created, updated, and assigned priority/test panel |
| FR-004 | Manual result entry | Must-have (MVP) | Phase 2 | EPIC-RESULTS, FEAT-RESULTS-MANUAL, STORY-RESULT-001 | Result entry persisted with validation and user attribution |
| FR-005 | Simple reporting | Must-have (MVP) | Phase 2 | EPIC-REPORTS, FEAT-REPORT-SIMPLE, STORY-REPORT-001 | Lab report generated from completed results and exportable |
| FR-006 | User management and access control | Must-have (MVP) | Phase 1-2 | EPIC-ACCESS, FEAT-RBAC-CORE, STORY-ACCESS-001 | Roles govern endpoint/UI access; admin manages users |
| FR-007 | Audit trail and compliance logging | Must-have (MVP) | Phase 1-2 | EPIC-AUDIT, FEAT-AUDIT-CORE, STORY-AUDIT-001 | Regulated actions emit immutable audit events |
| FR-008 | Results validation and multi-level approvals | Must-have | Phase 3 | EPIC-RESULTS, FEAT-RESULTS-VALIDATION, STORY-RESULT-010 | Approval workflow enforces role-based signoff |
| FR-009 | Quality control dashboard | Must-have | Phase 3 | EPIC-QC, FEAT-QC-DASH, STORY-QC-001 | QC metrics and control limits visible in real time |
| FR-010 | Instrument integration (bidirectional) | Must-have | Phase 4 | EPIC-INTEGRATION, FEAT-INSTRUMENT-ADAPTER, STORY-INT-001 | Instrument results import and acknowledgments are tracked |
| FR-011 | Workflow management engine | Must-have | Phase 3 | EPIC-WORKFLOW, FEAT-WORKFLOW-CONFIG, STORY-WF-001 | Department/test workflows configurable and executable |
| FR-012 | Critical value alerting and escalation | Must-have | Phase 3 | EPIC-ALERTS, FEAT-CRITICAL-VALUES, STORY-ALERT-001 | Panic values trigger alert and acknowledgment trail |
| FR-013 | EMR/EHR integration via HL7 FHIR | Must-have | Phase 4 | EPIC-INTEGRATION, FEAT-FHIR-EXCHANGE, STORY-INT-020 | Bidirectional patient/order/result exchange works with target EHR |
| FR-014 | Reference lab integration | Important | Phase 4 | EPIC-REFLAB, FEAT-SENDOUT, STORY-REF-001 | Send-out orders and imported results reconciled |
| FR-015 | Inventory management | Important | Phase 5 | EPIC-INVENTORY, FEAT-INVENTORY-CORE, STORY-INV-001 | Stock, expiration, and reorder points tracked |
| FR-016 | Billing and revenue cycle | Important | Phase 5 | EPIC-BILLING, FEAT-CPT-CLAIMS, STORY-BILL-001 | CPT mapped and invoice/claim baseline generated |
| FR-017 | Dashboard analytics | Important | Phase 5 | EPIC-ANALYTICS, FEAT-KPI-OPS, STORY-AN-001 | Operational/adoption/quality metrics available |
| FR-018 | Mobile app capabilities | Important | Phase 5+ | EPIC-MOBILE, FEAT-MOBILE-CORE, STORY-MOB-001 | Mobile collection/review scope defined and piloted |
| FR-019 | Patient portal integration | Important | Phase 5 | EPIC-PORTAL, FEAT-RESULT-RELEASE, STORY-PORT-001 | Secure result release with configurable rules |
| FR-020 | Temperature monitoring | Important | Phase 3-5 | EPIC-EQUIPMENT, FEAT-TEMP-MON, STORY-EQP-010 | Environmental telemetry captured and alerted |
| FR-021 | Batch processing engine | Important | Phase 3 | EPIC-BATCH, FEAT-WORKLIST, STORY-BATCH-001 | Batch/worklist generation improves throughput |
| FR-022 | Multi-location support | Important | Phase 5 | EPIC-MULTISITE, FEAT-SITE-CONFIG, STORY-SITE-001 | Site-scoped config and data isolation enforced |
| FR-023 | Maintenance scheduling | Nice-to-have | Phase 5+ | EPIC-EQUIPMENT, FEAT-MAINT-SCHED, STORY-EQP-020 | Preventive maintenance schedules and history stored |

## Advanced / Differentiator Requirements

| Req ID | Requirement | Priority | Phase Target | Backlog IDs |
|---|---|---|---|---|
| AR-001 | AI-powered result verification | Innovative | Phase 6 | EPIC-AI, FEAT-AI-VERIFY, STORY-AI-001 |
| AR-002 | Predictive analytics engine | Innovative | Phase 6 | EPIC-AI, FEAT-PREDICTIVE, STORY-AI-010 |
| AR-003 | NLP for unstructured pathology interpretation | Innovative | Phase 6 | EPIC-AI, FEAT-NLP-CODING, STORY-AI-020 |
| AR-004 | Blockchain result integrity | Innovative | Deferred | EPIC-RESEARCH, FEAT-BLOCKCHAIN-PILOT |
| AR-005 | IoT device orchestration | Innovative | Phase 6 | EPIC-IOT, FEAT-IOT-MGMT, STORY-IOT-001 |
| AR-006 | Automated report narrative generation | Innovative | Phase 6 | EPIC-AI, FEAT-NARRATIVE, STORY-AI-030 |
| AR-007 | Genomics data pipeline | Important | Phase 6+ | EPIC-GENOMICS, FEAT-GENO-PIPELINE |

## Non-Functional Requirements

| NFR ID | Requirement | Phase Target | Backlog IDs | Validation Approach |
|---|---|---|---|---|
| NFR-001 | CLIA/CAP/ISO 15189 compliance support | Phase 0+ | EPIC-COMPLIANCE, FEAT-CONTROL-MATRIX | Control evidence review per release |
| NFR-002 | Immutable audit records | Phase 1 | EPIC-AUDIT, FEAT-AUDIT-IMMUTABLE | Tamper-evidence verification + retention checks |
| NFR-003 | RBAC + MFA + session management | Phase 1 | EPIC-ACCESS, FEAT-MFA-SESSION | Security test suite and role tests |
| NFR-004 | Real-time dashboard responsiveness | Phase 3+ | EPIC-ANALYTICS, FEAT-REALTIME | Performance budget and latency tests |
| NFR-005 | Cloud-native scalability | Phase 5 | EPIC-PLATFORM, FEAT-SCALE-OPS | Load/stress testing and autoscale rehearsal |
| NFR-006 | Zero-downtime deploy where applicable | Phase 5 | EPIC-PLATFORM, FEAT-DEPLOY-HA | Blue/green or rolling deploy test evidence |
| NFR-007 | HL7 FHIR interoperability | Phase 4 | EPIC-INTEGRATION, FEAT-FHIR-EXCHANGE | Contract tests against FHIR profiles |
| NFR-008 | PHI security and safe handling | Phase 1+ | EPIC-SECURITY, FEAT-PHI-GUARDRAILS | Data classification and masking checks |

## Traceability Governance
1. Each backlog item must include the relevant `FR-*`/`NFR-*` tag.
2. Story acceptance tests must reference at least one requirement ID.
3. Release notes must report completion by requirement ID.
