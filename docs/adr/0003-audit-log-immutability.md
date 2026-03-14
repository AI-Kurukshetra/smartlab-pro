# ADR-0003: Immutable Audit Logging Strategy

- Status: Accepted
- Date: 2026-03-14

## Context
Regulatory and forensic requirements demand complete, tamper-evident records for regulated actions.

## Decision
Implement append-only audit storage with immutable event semantics, actor metadata, and timestamped action records for all critical domain actions.

Minimum audit fields:
1. event_id
2. occurred_at (UTC)
3. actor_user_id
4. actor_role
5. action_type
6. entity_type
7. entity_id
8. before_snapshot (where allowed)
9. after_snapshot (where allowed)
10. correlation_id

## Consequences
Positive:
1. Supports CLIA/CAP/ISO audit expectations.
2. Enables incident reconstruction and legal defensibility.

Negative:
1. Storage growth and retention planning required.
2. Sensitive data masking policy must be enforced in snapshots.

## Guardrails
1. No update/delete operations on audit events.
2. Integrity checks run in scheduled jobs.
3. Audit event coverage is tested for regulated workflows.
