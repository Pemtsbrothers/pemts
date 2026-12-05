# ADR-003: Correlated Execution Lifecycle and Failure Classification

- **Status:** Proposed
- **Date:** 2026-11-16
- **Decision owner:** PEMTS Brothers Ltd
- **System:** PEMTS Atlas — Samuel AI Foundation
- **Implementation:** `src/samuel/core/orchestrator.js`
- **Related implementation:** `src/samuel/context/executionContext.js`, `src/samuel/observation/executionEvent.js`, `src/samuel/telemetry/telemetryObserver.js`, `src/samuel/telemetry/telemetryRecord.js`
- **Verification:** `tests/architecture/samuelExecutionLifecycle.test.js`

---

## 1. Context

Samuel's orchestrator coordinates request execution through provider
resolution, provider execution, response construction and observation.

The earlier execution lifecycle did not fully account for provider resolution
failures. Resolution occurred before the execution context and lifecycle
observation were established. Consequently, resolution failures could escape
the normal correlated execution lifecycle.

Execution duration also needed to include provider resolution.

The lifecycle requires consistent correlation across request, execution,
observation and telemetry records. It must also preserve the original
operational error and distinguish the stage at which execution failed.

The implementation must retain immutable execution context snapshots and
must not change Samuel's identity or the existing lifecycle event names.

## 2. Decision

The proposed approach is to establish the execution lifecycle immediately
after successful request normalization.

The orchestrator shall:

1. Normalize and validate the request before beginning execution lifecycle
   processing.
2. Create the initial execution context before provider resolution.
3. Establish request, trace and execution correlation identifiers.
4. Publish or attempt the `execution.started` lifecycle event before provider
   resolution.
5. Include provider resolution in the measured execution duration.
6. Preserve the initial execution identity and start time when deriving a
   provider-associated context snapshot.
7. Publish or attempt exactly one terminal lifecycle event from the
   orchestrator's execution path: `execution.completed` or
   `execution.failed`.
8. Preserve and rethrow the original operational error.
9. Keep observation and telemetry failures non-authoritative with respect to
   the provider execution result.

The initial `execution.started` event intentionally carries a null provider
because provider resolution has not yet completed. Subsequent lifecycle
events carry the resolved provider name when available.

## 3. Immutable Execution Context

Provider association shall produce a new immutable execution context snapshot.

The provider-associated snapshot preserves:

- `requestId`
- `traceId`
- `executionId`
- Original `startedAt`
- Execution metadata

It adds the resolved provider and associated model information.

The original context remains immutable. A finalized context cannot be
reopened or modified through provider association.

## 4. Failure Classification

Lifecycle events and telemetry records may carry an optional `failureStage`.

The proposed failure stages are:

| Failure stage | Meaning |
|---|---|
| `provider_resolution` | Provider selection or resolution failed. |
| `provider_execution` | The resolved provider failed while executing the request. |
| `response_construction` | Construction of the Samuel response failed. |

The failure stage supplements the original error. It does not replace,
rewrite or conceal the operational error.

Invalid requests rejected during normalization do not begin the execution
lifecycle and therefore do not produce lifecycle events.

## 5. Correlation and Lifecycle Invariants

For a successfully normalized request:

- Request, trace and execution identifiers remain correlated throughout the
  lifecycle.
- Provider resolution is included in execution duration.
- The initial started event has no resolved provider.
- Later events use the resolved provider when available.
- The orchestrator attempts one terminal lifecycle event.
- A failure does not produce a contradictory completed lifecycle event.
- Observation delivery failures do not replace the original execution result.

The lifecycle event names remain unchanged:

- `execution.started`
- `execution.completed`
- `execution.failed`

## 6. Architectural Boundaries

This proposal does not authorize changes to:

- Samuel's identity or primary orchestration responsibility.
- The `SamuelRequest` or `SamuelResponse` public contracts.
- Provider-specific error semantics.
- Provider adapter responsibilities.
- Provider selection and routing contracts beyond the requirements of
  lifecycle integration.
- The bounded observation diagnostic retention policy.
- Atlas platform version authority.

The proposal does not establish guaranteed observer delivery or durable
telemetry persistence. Lifecycle publication and successful delivery are
separate concerns.

## 7. Consequences

### Positive consequences

- Provider resolution failures become part of the correlated lifecycle.
- Execution duration includes provider resolution.
- Failure stages improve operational diagnosis.
- Immutable context snapshots preserve execution identity and timing.
- Original operational errors remain available to callers.
- Response construction failures are classified without publishing a
  contradictory completed event.
- Invalid requests remain outside the execution lifecycle.

### Trade-offs and limitations

- The initial started event cannot identify the provider before resolution.
- Observer delivery remains subject to observer and telemetry availability.
- Failure classification is limited to the explicitly defined stages.
- This proposal does not introduce durable lifecycle persistence.
- The implementation does not guarantee exactly-once delivery to external
  observers.

## 8. Implementation and Verification Evidence

The implementation is present in the referenced Samuel source files.

The dedicated lifecycle test suite covers:

- Provider resolution failure.
- Provider execution failure.
- Immutable provider-associated context snapshots.
- Failure-stage propagation into telemetry.
- Invalid requests rejected before lifecycle initiation.
- Successful lifecycle correlation and timestamp continuity.
- Response construction failure.

Recorded verification results:

- Targeted SAM-G01 tests: 7 passed.
- Full architecture test suite: 82 passed, 0 failed.
- Version consistency checks: 15 passed.
- `git diff --check`: clean.

Atlas remains at version `0.7.0`.

The implementation is currently uncommitted. No implementation commit
reference is recorded in this proposal.

These results are implementation evidence. They do not independently
constitute formal architectural approval.

## 9. Related Records

- ADR-001: Bounded Observation Diagnostic Retention.
- ADR-002: Canonical Platform Versioning and Release Metadata.
- Samuel AI Foundation: `docs/architecture/samuel-ai-foundation.md`
- SAM-G01 lifecycle tests:
  `tests/architecture/samuelExecutionLifecycle.test.js`

---

**PEMTS Brothers Ltd**

*Build with purpose. Scale with wisdom. Serve with kindness.*
