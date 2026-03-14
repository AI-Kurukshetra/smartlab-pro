# SmartLab Pro — Implementation Plan

**Source:** Project statement (PDF), SRS-README.md, UIPlan.md  
**Purpose:** Identify gaps between the project statement and current codebase, and define a phased plan to implement missing or incomplete features.

---

## 1. Project Statement Summary

### 1.1 MVP Scope (Must Be Fully Delivered)

| # | Feature | Description |
|---|---------|-------------|
| 1 | Patient registration | Centralized patient demographics with verification and duplicate detection |
| 2 | Sample tracking | Full lifecycle with barcode/QR and chain of custody |
| 3 | Basic test ordering | Customizable panels, priority levels, physician workflows |
| 4 | Manual result entry | Structured entry with validation, reference ranges, approval workflows |
| 5 | Simple reporting | Customizable templates, distribution, delivery tracking |
| 6 | User management | Role-based permissions, MFA, session management |
| 7 | Audit logging | Complete audit trail for CLIA, CAP, ISO 15189; immutable records |

**Strategy:** Focus on one laboratory type (e.g. clinical chemistry) before expanding.

### 1.2 Core Must-Have / Important Features (Beyond MVP)

- Sample Registration & Tracking (barcode/QR, chain of custody)
- Test Order Management (panels, priority, physician notification)
- Results Entry & Validation (reference ranges, multi-level approval)
- Patient Demographics Management
- **Quality Control Dashboard** (real-time QC, control limits, SPC)
- **Instrument Integration** (bidirectional analyzers, automated import)
- Report Generation Engine (templates, distribution, delivery tracking)
- Audit Trail & Compliance
- User Access Control (RBAC, MFA, session management)
- **Laboratory Workflow Management** (configurable workflows by department/test type)
- **Critical Value Alerting** (panic values, escalation, acknowledgment)
- Reference Lab Integration, Inventory, Billing, Dashboard Analytics
- **EMR/EHR Integration** (HL7 FHIR bidirectional)
- Mobile Lab App, Document Management, Patient Portal, Maintenance, Temperature Monitoring
- Batch Processing Engine, Multi-Location Support

### 1.3 Tech Stack (Project Statement)

- **Frontend:** React, TypeScript, Next.js, Material-UI, Redux Toolkit, WebSocket
- **Backend:** Node.js, Python, FastAPI, Express, GraphQL, Redis, Celery
- **Database:** PostgreSQL, MongoDB, Redis, InfluxDB, Elasticsearch
- **APIs:** HL7 FHIR, Twilio, SendGrid, Stripe, Epic MyChart, Cerner

*Current stack: Next.js, TypeScript, Tailwind, Supabase/PostgreSQL — acceptable per SRS-README.*

---

## 2. Current Implementation Summary

### 2.1 Implemented (API + DB + Lib)

- **Auth:** Login (email), session, RBAC, step-up MFA for high-privilege roles
- **Core LIS:** Patients, Specimens (barcode, custody events), Orders, Results (submit/approve), Reports (templates: standard/detailed, release, distribute), Users
- **Quality & workflow:** QC dashboard API, QC measurements, Alerts (list, create, ack), Workflows (definitions, runs), Batches (worklists)
- **Integration:** FHIR sync, instrument import, reference lab sendouts (reconcile), connectors, interface monitor, messages, dead-letter, retry
- **Commercial/scale:** Inventory (items, stock, alerts), Billing (invoices, claims, CPT mappings), Sites (multi-location, config), Analytics dashboard, Patient portal (releases, publish)
- **Equipment:** Temperature monitoring API, Maintenance API
- **Advanced:** AI (anomalies, predictions, NLP coding, narratives, governance), IoT devices (heartbeat), Innovation modules (blockchain, voice, RPA, collaboration, visualizations, digital-twin, genomics)
- **Platform:** Audit events, admin metrics, health, notifications/deliveries

### 2.2 Implemented (UI)

- **Routes:** Login, Dashboard (KPIs from analytics), Patients (list/detail/create/edit), Specimens (list/detail/create/edit), Orders (list/detail/create/edit), Results (list/detail/create/edit), Reports (list/detail/create/edit), Users (list/detail/create/edit), Audit (events), Documents, Maintenance, Collaboration, Visualizations, Blockchain, Voice, RPA, Digital Twin, Genomics
- **Shell:** Protected layout, sidebar nav, session, logout
- **Missing from sidebar/nav:** QC Dashboard, Alerts, Workflows, Batches, Inventory, Billing, Analytics (dedicated), Integration, Temperature, Patient Portal, Sites/Labs

---

## 3. Gap Analysis

### 3.1 MVP Completeness

| MVP Item | API/DB | UI | Gap |
|----------|--------|-----|-----|
| Patient registration | ✅ | ✅ | None |
| Sample tracking | ✅ (barcode, custody) | ✅ | Optional: QR/barcode scan UX in UI |
| Basic test ordering | ✅ | ✅ | Optional: panels UX, physician notification workflow |
| Manual result entry | ✅ (submit/approve) | ✅ | Optional: reference range display/validation in forms |
| Simple reporting | ✅ (templates) | ✅ | Optional: template CRUD; delivery tracking UI |
| User management | ✅ | ✅ | **MFA:** Only step-up; no full TOTP/SMS at login |
| Audit logging | ✅ | ✅ | None |

**Conclusion:** MVP is largely complete. Remaining: strengthen MFA (optional for MVP), optional UX for barcode/QR, reference ranges in result entry, and report delivery tracking in UI.

### 3.2 Core Features — Gaps

| Feature | Status | Gap |
|---------|--------|-----|
| **QC Dashboard** | API ✅, UI ❌ | No QC Dashboard page or nav link; dashboard only shows one QC metric |
| **Instrument Integration** | API (import only) ✅ | No dedicated Instruments CRUD; no UI for instrument list/config/monitoring |
| **Critical Value Alerting** | API ✅, UI ❌ | No Alerts page; no list/ack UI or nav link |
| **Laboratory Workflow Management** | API ✅, UI ❌ | No Workflows or Batches pages; no nav links |
| **Reference Lab Integration** | API ✅ | No UI for send-out management or reconciliation |
| **Inventory** | API ✅, UI ❌ | No Inventory page or nav link |
| **Billing** | API ✅, UI ❌ | No Billing page or nav link |
| **Dashboard Analytics** | API ✅, partial UI | Dashboard exists; no dedicated Analytics page with filters/drill-down |
| **EMR/EHR Integration** | API (FHIR sync) ✅ | No Integration hub UI (connectors, FHIR sync status, interface health) |
| **Document Management** | API ✅, UI ✅ | Documents list/detail exists |
| **Patient Portal** | API ✅, UI ❌ | No Patient Portal admin UI (releases, publish) |
| **Temperature Monitoring** | API ✅, UI ❌ | No Temperature page or nav link |
| **Multi-Location (Sites)** | API ✅, UI ❌ | No Sites/Labs admin page |
| **Report templates** | Fixed (standard/detailed) | No customizable template CRUD per project “customizable report templates” |

### 3.3 API vs Project Statement Naming

| Project statement | Current codebase | Action |
|-------------------|------------------|--------|
| `/labs` | `/sites` | Document as alias or add `/labs` alias if needed for compliance |
| `/instruments` | `/integration/instruments/import` only | Add instruments resource (CRUD + status) if required |

### 3.4 Compliance & Non-Functional

| Item | Status | Gap |
|------|--------|-----|
| CLIA / CAP / ISO 15189 | Audit trail ✅ | Optional: compliance checklist or report view |
| MFA | Step-up for high-privilege ✅ | Full login MFA (TOTP/SMS) not implemented |
| WebSocket / real-time | Not present | Project suggests WebSocket for real-time; no live QC/alerts/notifications channel |
| Mobile Laboratory App | N/A | Separate app or PWA; out of scope for this plan unless PWA added |

### 3.5 Advanced / Innovative

- AI, IoT, blockchain, voice, RPA, collaboration, visualizations, digital-twin, genomics: APIs and UI list/detail pages exist. Gaps are product-level (e.g. full AI model lifecycle, full IoT orchestration) rather than “missing module.”

---

## 4. Implementation Plan (Phased)

### Phase A — Close Core Feature UI Gaps (Must-Have)

**Goal:** Expose existing APIs for QC, Alerts, Workflows, Batches, Inventory, Billing, Temperature, and Integration so operators can use them.

| # | Task | Details |
|---|------|---------|
| A1 | **QC Dashboard page** | Add route `app/(dashboard)/qc/page.tsx`, consume `GET /api/v1/qc/dashboard` and `GET /api/v1/qc/measurements`; add “QC Dashboard” to sidebar nav |
| A2 | **Alerts page** | Add route `app/(dashboard)/alerts/page.tsx`, list alerts (filter by status/severity), acknowledge action using `PATCH /api/v1/alerts/[id]/ack`; add “Alerts” to nav |
| A3 | **Workflows page** | Add route `app/(dashboard)/workflows/page.tsx`, list definitions and runs via existing APIs; add “Workflows” to nav |
| A4 | **Batches page** | Add route `app/(dashboard)/batches/page.tsx`, worklists via `GET /api/v1/batches/worklists`; add “Batches” to nav |
| A5 | **Inventory page** | Add route `app/(dashboard)/inventory/page.tsx`, list items, stock, alerts via existing inventory APIs; add “Inventory” to nav |
| A6 | **Billing page** | Add route `app/(dashboard)/billing/page.tsx`, list invoices and claims, CPT mappings; add “Billing” to nav |
| A7 | **Temperature page** | Add route `app/(dashboard)/temperature/page.tsx`, consume `GET /api/v1/equipment/temperature`; add “Temperature” to nav (or under “Operations support”) |
| A8 | **Integration hub page** | Add route `app/(dashboard)/integration/page.tsx`, links or embeds to connectors, FHIR sync status, interface monitor, reference lab sendouts, dead-letter; add “Integration” to nav |
| A9 | **Sites (Labs) page** | Add route `app/(dashboard)/sites/page.tsx`, list sites and config via `GET /api/v1/sites` and config API; add “Sites” or “Labs” to nav |
| A10 | **Patient Portal admin** | Add route `app/(dashboard)/patient-portal/page.tsx` for releases and publish actions; add “Patient Portal” to nav (role-restricted if needed) |
| A11 | **Analytics page** | Add dedicated `app/(dashboard)/analytics/page.tsx` with filters and drill-down using analytics API; add “Analytics” to nav |
| A12 | **Sidebar and role-based nav** | Update `components/layout/app-shell.tsx`: add all new links; group by Operational / Quality & workflow / Operations support / Admin & compliance; apply role-based visibility where applicable |

**Deliverable:** All core operational and admin features accessible from the UI with consistent list/detail/action patterns.

---

### Phase B — Instrument and Labs API Alignment

| # | Task | Details |
|---|------|---------|
| B1 | **Instruments resource** | If product requires a first-class “instruments” resource: add `GET/POST /api/v1/instruments` and `GET/PATCH /api/v1/instruments/[id]` (and optional status sub-resource), plus DB table if not present; reuse or extend integration instrument import for “bidirectional” story |
| B2 | **Labs alias (optional)** | If stakeholders expect `/labs`: add route alias that delegates to sites service or document that “Sites” = “Labs” in UI and docs |

**Deliverable:** Instrument management and naming aligned with project statement where required.

---

### Phase C — Report Templates and Result Entry UX

| # | Task | Details |
|---|------|---------|
| C1 | **Report template management** | Design: either extend existing template enum (standard/detailed) with a small template registry (name, body template) or add CRUD for “report templates” entity; add API and UI for lab admins to create/edit templates |
| C2 | **Reference ranges in result entry** | In result entry form (create/edit), display reference range for selected analyte (from DB or config); optional: validate value against range and show warning |
| C3 | **Report delivery tracking in UI** | On report detail or list, show delivery status (if API exposes it); link to notifications/deliveries if applicable |

**Deliverable:** Customizable report templates and clearer result entry with reference ranges; delivery visibility.

---

### Phase D — MFA and Compliance Hardening

| # | Task | Details |
|---|------|---------|
| D1 | **Full MFA at login** | Add optional TOTP (or SMS) second factor: enrollment flow, challenge at login, store verified state in session; keep step-up MFA for sensitive actions |
| D2 | **Compliance view** | Optional: add “Compliance” or “Compliance checklist” page that surfaces audit summary, retention, and links to CLIA/CAP/ISO 15189–relevant audit events or exports |

**Deliverable:** Stronger auth and optional compliance visibility for regulators.

---

### Phase E — Real-Time and Mobile (Optional)

| # | Task | Details |
|---|------|---------|
| E1 | **WebSocket or SSE** | Add a real-time channel (e.g. WebSocket or Server-Sent Events) for QC updates, critical alerts, or notifications; update QC Dashboard and Alerts UI to subscribe for live updates |
| E2 | **PWA / mobile-friendly** | If “Mobile Laboratory App” is in scope: make app installable PWA and ensure key flows (e.g. sample collection, result review, critical value notifications) are responsive and touch-friendly |

**Deliverable:** Real-time updates where needed; optional PWA for field/mobile use.

---

## 5. Priority and Order of Execution

1. **Phase A (Core UI gaps)** — Highest impact; unblocks daily use of QC, Alerts, Workflows, Batches, Inventory, Billing, Temperature, Integration, Sites, Patient Portal, and Analytics.
2. **Phase B (Instruments/Labs)** — Do if product or compliance explicitly requires first-class instruments or `/labs` naming.
3. **Phase C (Templates and result UX)** — Improves reporting and result entry quality; can run in parallel with Phase A or right after.
4. **Phase D (MFA and compliance)** — Important for “User Access Control” and regulatory storytelling; schedule after core UI.
5. **Phase E (Real-time and mobile)** — Optional; implement when product prioritizes live dashboards or mobile workflows.

---

## 6. Success Criteria

- **MVP:** All seven MVP items have working API and UI; audit and user management in place; MFA and barcode/QR UX improved as per plan.
- **Core features:** QC Dashboard, Critical Value Alerting, Workflows, Batches, Inventory, Billing, Temperature, Integration, Sites, Patient Portal, and Analytics are accessible and usable from the UI.
- **Alignment:** Naming and resources (instruments, labs/sites) documented or implemented per project statement.
- **Compliance:** Audit trail and optional compliance view support CLIA/CAP/ISO 15189 storytelling; MFA strengthened per Phase D.

---

## 7. References

- **Project statement:** `project_statement.pdf`
- **SRS:** `SRS-README.md`
- **UI plan:** `UIPlan.md`
- **Scope and roadmap:** `docs/phase-0/02-scope-and-roadmap.md`
- **README:** `README.md` (current phase summary)

*This plan is the single implementation roadmap for closing gaps between the project statement and the SmartLab Pro codebase. Update PLAN.md as phases are completed or scope changes.*
