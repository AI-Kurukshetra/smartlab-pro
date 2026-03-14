# ADR-0002: API Versioning and Error Contract

- Status: Accepted
- Date: 2026-03-14

## Context
The platform requires stable API evolution for web, mobile, and integration clients.

## Decision
Use path-based API versioning (`/api/v1`) and a standardized error body.

Error shape:
```json
{
  "code": "STRING_CODE",
  "message": "Human-readable message",
  "details": {}
}
```

## Consequences
Positive:
1. Predictable API compatibility strategy.
2. Easier client-side error handling and observability.

Negative:
1. Requires version lifecycle management and deprecation policy.
2. Adds governance overhead for contract changes.

## Guardrails
1. Breaking changes require new API version.
2. All endpoints return structured errors.
3. API changes must include contract tests.
