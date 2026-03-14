# ADR-0001: Modular Monolith First

- Status: Accepted
- Date: 2026-03-14

## Context
SmartLab Pro must deliver regulated MVP capabilities quickly while supporting future scale and integrations.

## Decision
Adopt a modular monolith architecture for early phases, with clear domain boundaries and service abstractions to enable future extraction of services if needed.

## Consequences
Positive:
1. Faster initial delivery and lower operational complexity.
2. Strong transactional consistency across core LIS workflows.
3. Easier debugging and audit traceability in early releases.

Negative:
1. Potential coupling risk if module boundaries are not enforced.
2. Scaling is initially application-wide rather than per service.

## Guardrails
1. Domain modules with explicit interfaces.
2. No cross-module data access except through service contracts.
3. ADR review before any service extraction.
