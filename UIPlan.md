# SmartLab Pro — Frontend UI Implementation Plan

This document is the single reference for building the SmartLab Pro web UI. The goal is a **sleek**, **modern**, and **easygoing** interface with strong UI/UX. API and database are already implemented; the frontend will consume `/api/v1/*` with session-based auth.

---

## 1. Current Project State (No Existing UI)

### 1.1 Verified Structure (as of plan date)

- **App Router (UI):**
  - `app/layout.tsx` — Root layout only (Geist fonts, Tailwind, basic metadata).
  - `app/globals.css` — Tailwind import + minimal CSS variables (`--background`, `--foreground`) and dark mode.
  - **No** `app/page.tsx` (no home route).
  - **No** login page, dashboard, or any feature routes.
- **Components:** **None.** No `components/` directory exists.
- **API layer:** Implemented under `app/api/v1/` (auth, patients, specimens, orders, results, reports, users, qc, alerts, workflows, batches, inventory, billing, analytics, integration, AI, audit, admin, etc.).
- **Backend / lib:** `lib/core/` (api, auth, audit, config, observability), `lib/modules/` (domain services for patients, specimens, orders, results, reports, users, qc, alerts, workflows, etc.).
- **Data:** `db/migrations/` for schema; Supabase/PostgreSQL.
- **Docs:** `docs/` (phase-0–6, adr, supabase-setup), `README.md`, `SRS-README.md`, `PLAN.md`.

**Conclusion:** The UI is greenfield. All pages, layouts, and components need to be created.

### 1.2 Tech Stack (from project)

- **Framework:** Next.js 16 (App Router), React 19, TypeScript.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`).
- **Fonts:** Geist, Geist Mono (already in `layout.tsx`).
- **No** UI component library (e.g. MUI) — use Tailwind and custom components.

---

## 2. Design Direction (Sleek, Modern, Easygoing)

- **Visual:** Clean, spacious layouts; subtle borders/shadows; restrained palette (soft neutrals + one accent for actions and status). Rounded corners and consistent spacing (e.g. 4/8 px grid).
- **Typography:** Keep Geist. Clear hierarchy: sans for headings and body, mono only for IDs/codes. Comfortable line-height and font sizes (e.g. 14–16 px body).
- **Tone:** “Easygoing” = minimal visual noise, predictable navigation, clear feedback (loading, success, errors). Avoid dense tables without filtering/pagination; make primary actions obvious.
- **Accessibility & responsiveness:** WCAG 2.1 AA where practical; keyboard and screen-reader friendly; mobile-first (sidebar collapses to drawer on small screens).

---

## 3. Design System and Tokens

- **Location:** Extend `app/globals.css` (or a dedicated `app/tokens.css` imported there). Use CSS variables for:
  - **Colors:** Keep `--background`, `--foreground`; add primary (e.g. blue/teal), success, warning, error, muted text, borders.
  - **Spacing:** 4 / 8 / 12 / 16 / 24 / 32 / 48.
  - **Radius:** e.g. `--radius-sm`, `--radius-md`, `--radius-lg`.
  - **Shadows:** One or two subtle elevations for cards and dropdowns.
- **Dark mode:** Keep `prefers-color-scheme: dark` and define a full token set so components stay consistent.
- **Primitives:** Build a small set in `components/ui/`: Button, Input, Select, Card, Badge, Table (with sort/pagination), Modal, Toast/notification, Spinner. Tailwind-based; add dependencies only if needed (e.g. headless combobox for complex selects later).

---

## 4. Authentication and Session

- **Login:** Single route `/login`. Form: email (required) → `POST /api/v1/auth/login`. On success: store `session` and `sessionHeader` (e.g. in memory + `sessionStorage`), set `x-smartlab-session` for API client, redirect to `/dashboard` (or `/`).
- **Session persistence:** On load, if no in-memory session but `sessionStorage` has one, restore and optionally call `GET /api/v1/auth/session` to validate. If invalid/expired, clear storage and redirect to `/login`.
- **API client:** Centralized fetch wrapper (e.g. `lib/api/client.ts`) that:
  - Attaches `x-smartlab-session` from current session.
  - Handles 401 → redirect to `/login`.
  - Parses 4xx/5xx error shape from backend (`error.code`, `error.message`, optional `details`).
- **Protected layout:** Wrapper that checks session; if missing, redirect to `/login`. Use for all routes under the main app (e.g. everything except `/login`).

---

## 5. App Shell and Navigation

- **Shell:** Persistent layout for authenticated app: **sidebar** (collapsible on small screens) + **main** content + **header** (breadcrumb, user menu, global actions).
- **Sidebar:** Grouped nav by domain (aligned with API and SRS):
  - **Operational:** Dashboard, Patients, Specimens, Orders, Results, Reports
  - **Quality & workflow:** QC Dashboard, Alerts, Workflows, Batches
  - **Operations support:** Inventory, Temperature
  - **Admin / compliance:** Users, Audit, Billing, Analytics, Integration, AI/Governance (or under “Settings”)
- **Role-based visibility:** Show/hide nav sections by `session.role` and permissions (e.g. `patients:read`, `analytics:read`).
- **Header:** Page title or breadcrumb; right: notifications (optional for MVP), user avatar/email, logout. Keep uncluttered.

---

## 6. MVP Screens (Priority Order)

Map each screen to existing APIs; keep flows simple.

| Screen | Purpose | Key API(s) | UX notes |
|--------|---------|------------|----------|
| **Login** | Email sign-in | `POST /api/v1/auth/login` | Single field, clear error, optional “Remember me” via sessionStorage. |
| **Dashboard** | Landing after login; KPIs and quick links | `GET /api/v1/analytics/dashboard` | Cards for high-level metrics; shortcuts to Patients, Orders, Pending results, Alerts. |
| **Patients** | List, search, create | `GET/POST /api/v1/patients` (pagination) | Table with filters; “New patient”; row → detail. Form: fullName, dateOfBirth, medicalRecordNumber. |
| **Patient detail** | View one patient | Patient by id (or list + client filter) | Demographics; sections: Orders, Specimens, Results, Reports (links to list views filtered by patient). |
| **Specimens** | List and register | `GET/POST /api/v1/specimens`, `PATCH .../status` | Table with status, patient link, dates; “Register specimen”; status updates. |
| **Orders** | List and create | `GET/POST /api/v1/orders` | Link to patient/specimen; order tests/panels; clear success and order ID. |
| **Results** | List, submit, approve | `GET /api/v1/results`, `POST .../submit`, `PATCH .../approve` | Filters by status; result entry form; approval for pathologist. |
| **Reports** | List, release, distribute | `GET /api/v1/reports`, `PATCH .../release`, `POST .../distribute` | List by patient/date; release and distribute actions. |
| **Users** | List (admin) | `GET /api/v1/users` | Table with role, status. |
| **Audit** | View audit trail | `GET /api/v1/audit/events` | Time-range and entity filters; read-only table (actor, action, entity, timestamp). |

Use consistent patterns: list → detail → action modals or slide-overs; inline validation and server error display.

---

## 7. Component and File Structure (To Be Created)

### 7.1 Routes (App Router)

- `app/page.tsx` — Redirect to `/dashboard` or `/login` based on session.
- `app/login/page.tsx` — Login form.
- `app/(dashboard)/layout.tsx` — Protected layout (sidebar + header); wrap all authenticated pages.
- `app/(dashboard)/dashboard/page.tsx` — Dashboard.
- `app/(dashboard)/patients/page.tsx` — Patient list.
- `app/(dashboard)/patients/[id]/page.tsx` — Patient detail.
- `app/(dashboard)/specimens/page.tsx` — Specimen list.
- `app/(dashboard)/orders/page.tsx` — Order list (and create).
- `app/(dashboard)/results/page.tsx` — Results list and actions.
- `app/(dashboard)/reports/page.tsx` — Reports list and actions.
- `app/(dashboard)/users/page.tsx` — User list (admin).
- `app/(dashboard)/audit/page.tsx` — Audit events.

(Additional routes for QC, Alerts, Workflows, Batches, Inventory, Billing, Analytics, Integration, AI can follow the same pattern under `app/(dashboard)/`.)

### 7.2 Components

- `components/ui/*` — Primitives: Button, Input, Select, Card, Badge, Table, Modal, Toast, Spinner.
- `components/layout/*` — Sidebar, Header, AppShell (sidebar + header + main).
- `components/domain/*` — PatientForm, SpecimenTable, OrderForm, ResultEntryForm, etc., composing UI primitives and calling the API client.

### 7.3 Data and API Layer

- **Client:** `lib/api/client.ts` — Fetch wrapper with session header and error handling.
- **Domain helpers (optional):** `lib/api/patients.ts`, `lib/api/orders.ts`, etc., that use the client and expose typed functions for the UI.
- **State:** Prefer Server Components for initial data where possible. For forms and client-heavy screens, use Client Components with local state or small hooks that call the API client.

---

## 8. UX Polish

- **Loading:** Skeleton loaders or spinners for list/detail; disable submit and show spinner on form submit.
- **Errors:** Toast or inline message from API `error.message`; 401 → redirect to login; 403 → “You don’t have permission.”
- **Empty states:** e.g. “No patients yet — add your first patient” with primary action.
- **Confirmation:** Destructive or critical actions (e.g. release report, approve result) use a small modal confirm.
- **URLs:** Meaningful paths (`/patients`, `/patients/[id]`, `/orders?patientId=...`); preserve filters in URL where useful.

---

## 9. Implementation Order

1. **Design tokens and UI primitives** — Extend `globals.css`; add `components/ui` (Button, Input, Card, Table, Spinner, Modal).
2. **API client and auth** — `lib/api/client.ts` with `x-smartlab-session`; login page; session persistence; protected layout.
3. **App shell** — Sidebar (nav + role-based visibility), Header, responsive behavior.
4. **Root and dashboard** — `app/page.tsx` redirect; `app/(dashboard)/dashboard/page.tsx` with simple KPIs from analytics API.
5. **Patients** — List + create form + detail page wired to `/api/v1/patients`.
6. **Specimens, Orders, Results, Reports** — List and key actions (register, submit, approve, release) using existing APIs.
7. **Users and Audit** — Read-only list screens with filters.
8. **Polish** — Loading states, error toasts, empty states, confirmations, accessibility pass.

---

## 10. Summary

- **Current UI:** None. Only `app/layout.tsx` and `app/globals.css` exist; no pages or components.
- **Design:** Tailwind-only design system with CSS variables; sleek, modern, easygoing; accessible and responsive.
- **Auth:** Login page, session in memory + sessionStorage, API client with `x-smartlab-session`, protected layout.
- **Shell:** Sidebar (role-aware) + header; collapsible on small screens.
- **MVP screens:** Login, Dashboard, Patients (list/detail/create), Specimens, Orders, Results, Reports, Users, Audit — all wired to existing `/api/v1/*` endpoints.
- **Structure:** `app/(dashboard)/*` routes; `components/ui`, `components/layout`, `components/domain`; thin API layer in `lib/api/`.
- **UX:** Loading, error handling, empty states, confirmations, clear navigation and hierarchy.

This plan aligns with the project statement and SRS, uses the existing API and auth model, and keeps the UI implementation incremental and maintainable.
