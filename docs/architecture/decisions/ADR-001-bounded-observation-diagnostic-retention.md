# ADR-001: Bounded Observation Diagnostic Retention

- **Status:** Accepted
- **Date:** 2026-11-02
- **Decision owner:** PEMTS Brothers Ltd
- **System:** PEMTS Atlas
- **Implementation:** `src/samuel/core/orchestrator.js`
- **Verification:** `tests/architecture/orchestratorProviderResolver.test.js`

---

## 1. Context

Samuel's orchestrator publishes observation events through the observer
registry.

The registry returns results for individual observers, including failed
observations. Previously, the orchestrator awaited the notification operation
but discarded the returned results.

Consequently, failed observer outcomes could become unavailable for
troubleshooting and correlation.

Telemetry persistence is a separate concern. If a telemetry write fails, a
diagnostic record that was never persisted cannot subsequently be recovered
through telemetry queries.

PEMTS therefore requires a diagnostic retention mechanism that does not
depend on successful telemetry persistence and does not alter the authoritative
execution response.

## 2. Decision

The Samuel orchestrator shall retain failed per-observer results returned by
the observer registry in a separate, bounded, in-memory diagnostic store.

The diagnostic store is supplementary and non-authoritative. Its operation
must not change the provider result, replace the original provider error, or
alter the response contract.

Only failed observer results are retained. Successful observation results
are excluded.

## 3. Retention Policy

- Default capacity: **500 diagnostic records**.
- Capacity is configurable through the optional constructor options object
  using `observationDiagnosticsCapacity`.
- Capacity must be a positive integer. Invalid capacity values are rejected.
- When capacity is reached, the oldest record is evicted before a new record
  is retained (FIFO).
- Diagnostic records are retained in memory only.
- Diagnostic storage is independent of telemetry storage and reset operations.

## 4. Diagnostic Information and Access

Retained diagnostic records preserve the available information:

- `requestId`
- `traceId`
- `executionId`
- `eventType`
- `observerIndex`
- `status`
- Serialized error information

The orchestrator exposes:

- `observationDiagnostics` — a frozen array snapshot.
- `getObservationDiagnosticsByExecutionId(executionId)`
- `getObservationDiagnosticsByRequestId(requestId)`
- `getObservationDiagnosticsByTraceId(traceId)`
- `resetObservationDiagnostics()` — clears diagnostic retention independently.

Diagnostic records and their top-level error objects are frozen to limit
external mutation through the exposed interfaces.

## 5. Architectural Boundaries

This decision does not authorize changes to:

- The `SamuelResponse` contract.
- Provider interfaces or provider error semantics.
- Provider resolution responsibilities.
- Telemetry service contracts or persistence responsibilities.
- Samuel's identity or orchestration responsibilities.

Observation diagnostics remain supplementary operational information. They
must not become an alternative source of authoritative execution results.

## 6. Consequences

### Positive consequences

- Failed observer outcomes remain available for troubleshooting.
- Diagnostics can be correlated by execution, request, or trace identifiers.
- Retention is bounded, limiting memory growth.
- Diagnostic reset is independent of telemetry reset.
- Provider and response contracts remain unchanged.

### Trade-offs and limitations

- Diagnostics exist only in process memory and are lost when the process
  restarts.
- FIFO eviction means older diagnostics are eventually discarded when
  capacity is reached.
- Only failed per-observer results returned by the registry are retained.
- Exceptions thrown by the registry itself that escape the notification call
  are not retained by this mechanism.
- No database, file, or remote diagnostic persistence is introduced.

## 7. Verification Evidence

The implementation was verified with:

```bash
node --test tests/architecture/*.test.js
```

Recorded result:

- Tests: 30
- Passed: 30
- Failed: 0

The implementation and tests were committed locally on `main`:

`1059b29 feat: add bounded observation diagnostic retention`

This commit is implementation evidence. The ADR records the accepted
architectural decision and its governing policy.

## 8. Related Records

- Samuel AI Foundation: `docs/architecture/samuel-ai-foundation.md`
