# ADR-0004: Integration Adapter Pattern

- Status: Accepted
- Date: 2026-03-14

## Context
SmartLab Pro must integrate with heterogeneous EHR systems, instruments, and reference labs with varying protocols and data quality.

## Decision
Use an adapter pattern with canonical internal models and per-integration mappers.

Adapter responsibilities:
1. Protocol handling (FHIR/REST/file/message)
2. Payload mapping to canonical models
3. Validation and normalization
4. Retry and dead-letter behavior
5. Observability and correlation IDs

## Consequences
Positive:
1. Isolates vendor-specific logic from core domains.
2. Improves maintainability and testability.
3. Enables gradual integration expansion.

Negative:
1. Additional upfront abstraction effort.
2. Requires strict contract governance for canonical models.

## Guardrails
1. No direct vendor payloads in core business modules.
2. Contract tests required per adapter.
3. Failed payloads must be traceable and replayable.
