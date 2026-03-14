# Domain Model and Bounded Contexts

## Bounded Contexts

1. Identity and Access
   - Users, roles, sessions, MFA policies
2. Patient Management
   - Patients, demographics, identity checks, duplicate detection
3. Specimen Lifecycle
   - Specimens, custody events, statuses, storage and location
4. Order Management
   - Test orders, panels, physician linkage, priorities
5. Result Processing
   - Result entry, validation, approvals, reference ranges
6. Reporting and Distribution
   - Reports, release rules, distribution tracking
7. Quality and Compliance
   - Quality controls, audit logs, controls/compliance evidence
8. Integration
   - FHIR adapters, instrument adapters, reference lab connectors
9. Operations
   - Inventory, equipment, maintenance, calibrations, temperature telemetry
10. Workflow and Alerts
   - Workflow definitions/runs, critical alerts, notification channels

## Context Map (High Level)

```mermaid
flowchart LR
    IAM[Identity and Access] --> Patient[Patient Management]
    Patient --> Specimen[Specimen Lifecycle]
    Specimen --> Orders[Order Management]
    Orders --> Results[Result Processing]
    Results --> Reports[Reporting and Distribution]
    Results --> QC[Quality and Compliance]
    Orders --> Workflow[Workflow and Alerts]
    Results --> Workflow
    Workflow --> Notify[Notification Delivery]
    Integration[Integration Context] <--> Patient
    Integration <--> Orders
    Integration <--> Results
    Ops[Operations Context] --> Workflow
    QC --> Analytics[Analytics/KPI]
    Reports --> Portal[Patient Portal]
```

## Core Entity Relationships

```mermaid
erDiagram
    PATIENTS ||--o{ SPECIMENS : has
    PATIENTS ||--o{ TEST_ORDERS : places
    PHYSICIANS ||--o{ TEST_ORDERS : requests
    TEST_PANELS ||--o{ TEST_ORDERS : selected_for
    TEST_ORDERS ||--o{ ORDER_TESTS : contains
    ORDER_TESTS ||--o{ TEST_RESULTS : yields
    REFERENCE_RANGES ||--o{ TEST_RESULTS : validates
    SPECIMENS ||--o{ TEST_RESULTS : source_of
    USERS ||--o{ TEST_RESULTS : entered_by
    USERS ||--o{ AUDIT_LOGS : performs
    ALERTS }o--|| TEST_RESULTS : triggered_by
    REPORTS }o--|| TEST_ORDERS : summarizes
    WORKFLOWS ||--o{ WORKFLOW_RUNS : executes
    WORKFLOW_RUNS ||--o{ ALERTS : emits
    LABS ||--o{ LOCATIONS : includes
    LOCATIONS ||--o{ SPECIMENS : processed_at
    INSTRUMENTS ||--o{ TEST_RESULTS : imports
    INVENTORY ||--o{ EQUIPMENT : supports
    EQUIPMENT ||--o{ MAINTENANCE : has
    EQUIPMENT ||--o{ CALIBRATIONS : requires
    DOCUMENTS }o--|| LABS : governed_by
```

## Domain Invariants (Initial)
1. A specimen must be linked to exactly one patient and one originating order.
2. Every result mutation must create an audit log event.
3. Critical results must generate an alert before report finalization.
4. Only authorized roles can approve results for release.
5. Site-scoped data cannot be accessed by unauthorized users from other locations.

## Data Ownership Rules
1. Patient context owns patient demographic truth.
2. Specimen context owns custody history and status transitions.
3. Result context owns result lifecycle and approval state.
4. Compliance context owns immutable audit event storage.
5. Integration context owns external payload mapping and retries.
