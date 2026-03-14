# Compliance Control Register

This register maps controls to CLIA, CAP, and ISO 15189 aligned implementation responsibilities.

## Control Matrix

| Control ID | Control Description | Standard Mapping | Owner Role | Implementation Phase | Evidence Artifact | Approval Gate |
|---|---|---|---|---|---|---|
| C-001 | Role-based access control for all PHI actions | CLIA, CAP, ISO 15189 | Security Lead | Phase 1 | Access policy + role tests | Security review |
| C-002 | MFA for privileged and administrative users | CAP, ISO 15189 | Security Lead | Phase 1 | MFA policy + auth logs | Security review |
| C-003 | Immutable audit logs for create/update/delete/signoff | CLIA, CAP, ISO 15189 | Compliance Lead | Phase 1 | Audit schema + tamper checks | Compliance review |
| C-004 | Result approval workflow with role segregation | CLIA, CAP | Lab Operations Lead | Phase 3 | Workflow definitions + UAT evidence | Clinical governance review |
| C-005 | Critical value escalation and acknowledgment tracking | CLIA, CAP | Lab Operations Lead | Phase 3 | Alert logs + SLA report | Clinical governance review |
| C-006 | PHI encryption in transit and at rest | CAP, ISO 15189 | Security Lead | Phase 1 | TLS/encryption config and verification | Security review |
| C-007 | Patient-result release rules and access constraints | CLIA, CAP | Product + Compliance | Phase 5 | Release rule config + test evidence | Compliance review |
| C-008 | Integration payload traceability and reconciliation | CLIA, ISO 15189 | Integration Lead | Phase 4 | Interface logs + retry/dead-letter evidence | Integration review |
| C-009 | Data retention and archival policy for regulated records | CLIA, CAP, ISO 15189 | Compliance Lead | Phase 1-2 | Retention policy + archive job evidence | Compliance review |
| C-010 | Backup/recovery for regulated data stores | CAP, ISO 15189 | Platform Lead | Phase 1 | Recovery drill reports | Platform review |
| C-011 | SOP/document control with versioning and access logs | CAP, ISO 15189 | Quality Manager | Phase 5 | Document metadata + access logs | Quality review |
| C-012 | Quality control trend and exception monitoring | CLIA, CAP | Quality Manager | Phase 3 | QC dashboard snapshots + threshold configs | Clinical governance review |

## Approval Process
1. Engineering implements control-linked stories with test evidence.
2. Control owner validates evidence against acceptance checklist.
3. Compliance lead signs off control status for release candidate.
4. Release manager blocks promotion if mandatory controls are not approved.

## Control Status Convention
1. `Not Started`
2. `In Progress`
3. `Implemented`
4. `Validated`
5. `Approved`

## Phase 0 Owner Assignment
1. Security Lead: C-001, C-002, C-006
2. Compliance Lead: C-003, C-009
3. Lab Operations Lead: C-004, C-005
4. Integration Lead: C-008
5. Platform Lead: C-010
6. Quality Manager: C-011, C-012
