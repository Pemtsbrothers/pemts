# Samuel AI Foundation

## PEMTS Atlas Architecture Specification

**Document:** Samuel AI Foundation
**Version:** 0.2
**Status:** Architecture Draft
**Target:** Atlas v0.8.x
**Owner:** PEMTS Brothers Ltd
**System:** PEMTS Atlas
**Last reviewed:** 2026-11-07

---

# 1. Overview

Samuel is the primary AI identity and orchestration layer of the PEMTS
Platform.

Samuel is not defined as a single external AI model, provider, API, or vendor.

External AI models, APIs, tools, memory systems, knowledge systems, and other
capabilities operate behind Samuel through controlled interfaces.

The central architectural principle is:

> **Samuel remains Samuel. External models and services are capabilities that
> Samuel can coordinate.**

Samuel represents the identity, coordination, policy-aware execution flow,
and response layer of the PEMTS AI ecosystem.

Underlying AI providers are implementation capabilities. They must remain
replaceable without redefining Samuel's identity.

This specification records the intended architecture and the implementation
baseline verified so far. It is an architecture draft, not an ADR and not
automatic approval of every proposed capability.

# 2. Architectural Objectives

The Samuel AI Foundation is intended to provide a modular architecture
capable of progressively supporting:

- Understanding user requests.
- Determining user intent and classifying tasks.
- Selecting appropriate capabilities.
- Coordinating AI providers.
- Retrieving relevant context.
- Executing authorized tools.
- Evaluating returned results.
- Combining information from multiple capabilities.
- Producing a final response under Samuel's identity.

These are architectural objectives. They do not all represent completed
implementation.

The foundation must be developed progressively. Each capability should be
introduced, tested, verified, documented, and integrated incrementally.

# 3. Samuel Identity

Samuel is the primary AI identity of PEMTS.

Samuel must maintain a consistent identity regardless of which underlying AI
provider performs a task.

If a request is processed by OpenRouter, OpenAI, Anthropic, or a future
provider, the user-facing identity remains Samuel.

The provider performs a capability. Samuel remains the identity and
orchestration layer.

```text
                         USER
                           |
                           v
                       SAMUEL
                           |
                           v
                 ORCHESTRATION LAYER
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
      PROVIDERS          TOOLS            MEMORY
          |                |                |
          v                v                v
      AI MODELS        APIs / DATA      CONTEXT / RAG
          |                |                |
          +----------------+----------------+
                           |
                           v
                    RESULT EVALUATION
                           |
                           v
                       SAMUEL
                           |
                           v
                         USER
# 4. Architectural Boundaries

The implementation separates orchestration, provider resolution, provider
execution, capability description, request/response contracts, and supporting
execution services.

The principal boundaries currently represented in source are:

| Boundary | Current responsibility |
|---|---|
| Samuel core | Orchestrates provider execution and maintains Samuel response identity. |
| Provider resolver | Coordinates capability-based provider selection and routing. |
| Provider selection | Determines whether a provider satisfies a requested capability. |
| Provider routing | Resolves the provider selected for execution. |
| Provider abstraction | Defines the common provider execution interface. |
| Adapter provider | Exposes an adapter through the provider abstraction. |
| Provider adapters | Translate provider-neutral requests into provider-specific operations. |
| Capability contracts | Describe provider capabilities and requirements. |
| Request/response contracts | Normalize input and define the public execution result. |
| Execution context | Carries request, trace and execution correlation. |
| Observation and telemetry | Record execution events and telemetry independently of provider results. |

These boundaries are intended to prevent provider-specific implementation
details from becoming Samuel's identity or orchestration contract.

# 5. Provider Independence

Provider independence is a governing architectural objective.

Samuel should depend on stable provider and capability contracts rather than
on a particular vendor's SDK, response format, or model identity.

The current implementation includes:

- `src/samuel/providers/provider.js`
- `src/samuel/providers/adapterProvider.js`
- `src/samuel/providers/adapters/adapter.js`
- `src/samuel/providers/factory/providerFactory.js`
- `src/samuel/resolution/providerResolver.js`
- `src/samuel/selection/providerSelection.js`
- `src/samuel/routing/providerRouter.js`
- `src/samuel/capabilities/providerCapability.js`

The adapter boundary requires an adapter to expose `getName()` and
`execute()`. `AdapterProvider` validates the adapter interface and delegates
execution to it.

The base adapter defines the adapter name and an abstract execution method.
Concrete adapters implement provider-specific behaviour behind that
interface.

## 5.1 Current provider implementations

| Provider | Current status |
|---|---|
| Test provider | Implemented for local and deterministic testing. |
| OpenRouter | Implemented through the OpenRouter adapter. |
| OpenAI | Recognized in configuration, but factory implementation is not yet available. |
| Anthropic | Recognized in configuration, but factory implementation is not yet available. |

The existence of a provider configuration entry does not establish that its
provider implementation is complete.

The current provider capability definitions declare chat and text support
and do not declare streaming support.

Provider substitution is tested at the resolver boundary. This establishes
that the resolver can route between providers behind the shared capability
contract in the tested scenarios. It does not establish that every external
provider has been integrated or validated against a live service.

# 6. OpenRouter Adapter

The OpenRouter adapter is located at:

`src/samuel/providers/adapters/openrouterAdapter.js`

It translates the current provider-neutral execution input into an
OpenRouter chat-completions request.

The adapter currently:

1. Validates that the request is a non-empty string.
2. Requires an API key.
3. Requires a configured model.
4. Sends a POST request to the OpenRouter chat-completions endpoint.
5. Uses bearer-token authorization.
6. Sends the configured model and user message.
7. Applies a configured timeout using `AbortController`.
8. Parses the provider response.
9. Normalizes usable message content into Samuel's provider result shape.

The successful result currently contains:

- Provider identity.
- Model identifier.
- Message content.
- Usage information when supplied by the provider.

When usage is absent, the adapter returns a null usage value. The configured
model is used as a fallback if the response omits the model.

## 6.1 Error mapping

The adapter maps provider and transport failures into the platform's
`ProviderError` contract.

| Failure | Error classification |
|---|---|
| HTTP 401 | Authentication |
| HTTP 429 | Rate limited |
| Other unsuccessful HTTP responses | Request error |
| Invalid JSON | Bad response |
| Missing usable message content | Bad response |
| Network failure | Request error |
| Aborted request / timeout | Timeout |

The error contract is defined in:

`src/samuel/errors/providerError.js`

The adapter tests use mocked network responses. They verify request formatting,
success normalization, validation, error mapping, network failure and timeout
behaviour without requiring a live provider call or real API credentials.

# 7. Request, Response and Execution Context

The request and response contracts are defined separately from provider
implementations.

Relevant source files:

- `src/samuel/contracts/request.js`
- `src/samuel/contracts/response.js`
- `src/samuel/contracts/capabilityRequirement.js`
- `src/samuel/context/executionContext.js`
- `src/samuel/context/requestId.js`
- `src/samuel/context/traceId.js`
- `src/samuel/context/executionId.js`

## 7.1 Request contract

The current request contract:

- Accepts and normalizes a non-empty string input.
- Establishes correlation identifiers when they are not supplied.
- Preserves explicitly supplied identifiers and metadata.
- Exposes capability requirements through the request contract.
- Freezes the request instance and its top-level metadata object.

The current immutability behaviour is shallow. Nested metadata values are not
guaranteed to be deeply immutable.

## 7.2 Provider execution boundary

The orchestrator passes normalized request input to the provider execution
interface. The provider does not receive the entire Samuel request object
through this execution call.

This keeps the current provider input boundary narrow and avoids making
provider implementations responsible for Samuel's complete execution
context.

## 7.3 Response contract

The response contract:

- Preserves Samuel's identity.
- Records the provider identity.
- Preserves the provider result.
- Carries response metadata and execution information.
- Provides a public serialization contract.

The provider result remains opaque to the response wrapper and is preserved
rather than silently rewritten.

Response metadata and the response instance receive shallow immutability
protection. This does not imply deep immutability of nested objects or the
provider result.

## 7.4 Execution context

The execution context carries request, trace and execution correlation.

It is maintained outside the provider-specific execution boundary and is
available to orchestration and supporting execution services.

# 8. Observation, Diagnostics and Telemetry

Observation and telemetry are supporting execution services. They must not
silently redefine provider execution semantics.

Relevant source areas include:

- `src/samuel/observation/`
- `src/samuel/telemetry/`
- `src/samuel/metrics/`
- `src/samuel/core/orchestrator.js`

The current orchestrator preserves provider execution results when observer
infrastructure fails or an observer returns a failed observation result.

## 8.1 Observation diagnostics

The orchestrator maintains bounded, in-memory diagnostic retention for failed
observer results.

Current behaviour:

- Default capacity is 500 records.
- A custom positive integer capacity can be configured.
- Retention uses FIFO eviction.
- Diagnostics can be retrieved by execution ID, request ID or trace ID.
- Successful observations are not retained as failures.
- Diagnostic reset is independent of telemetry reset.
- Diagnostic snapshots do not expose the internal collection storage.

Diagnostic records preserve relevant correlation information, event type,
observer index, status and serialized error information.

The retention is in-memory only. It is not durable across process restarts.
Immutability protections should not be interpreted as a guarantee of deep
immutability for every nested value.

The accepted decision governing this capability is ADR-001.

## 8.2 Telemetry and metrics

The current implementation includes telemetry services, telemetry sinks,
telemetry queries and an in-memory metrics collector.

The tested lifecycle includes execution correlation, telemetry persistence,
metrics collection and reset behaviour.

Tests establish that telemetry sink failures do not prevent metrics
collection in the tested scenario, and that resetting metrics does not erase
historical telemetry records.

These tests establish the tested failure and lifecycle behaviour. They do
not establish durable external telemetry storage or production monitoring
infrastructure.

# 9. Configuration and Version Authority

Provider configuration is maintained separately from provider execution.

The current configuration includes provider selection, model configuration,
timeout configuration and API-key environment-variable mapping.

The canonical Atlas platform version is maintained in `package.json`.
Runtime configuration reads that version rather than defining a competing
platform version.

Samuel's component identity version is separate from the Atlas platform
version. The two must not be conflated.

The canonical platform version and release metadata are governed by ADR-002.
At this specification's review date, Atlas remains v0.7.0. The v0.8.x target
does not itself authorize a version change.

# 10. Verified Implementation Baseline

The following findings were verified against the current implementation and
automated architecture test suite on 2026-11-07.

| Area | Verified finding |
|---|---|
| Provider adapter | Adapter identity, interface validation and delegation are tested. |
| Test adapter | Valid request handling and invalid input rejection are tested. |
| Provider factory | Test provider construction and unsupported provider rejection are tested. |
| Capability description | Provider capability description and provider definition composition are tested. |
| OpenRouter | Request formatting, successful response normalization, validation and error mapping are tested with mocks. |
| Provider resolution | Capability selection, routing, provider substitution and missing-provider behaviour are tested. |
| Provider independence | Orchestrator dependency boundaries, abstraction-based resolution, composition-root wiring and runtime provider substitution are tested. |
| Request contract | Input normalization, correlation identifiers, metadata and validation are tested. |
| Response contract | Samuel identity, provider result preservation and serialization are tested. |
| Execution context | Request and trace correlation are tested. |
| Orchestration | Provider delegation and preservation of provider results and errors are tested. |
| Observation | Failure isolation, diagnostic retention, retrieval and reset behaviour are tested. |
| Telemetry and metrics | Correlation, sink failure handling and reset lifecycle behaviour are tested. |
| Version authority | Runtime, Swagger, company API and homepage version consistency are tested. |

Verification record:

- Architecture test command: `npm test`
- Result: 75 tests passed, 0 failed.
- Version validation: `npm run version:check`
- Result: 15 consistency checks passed.
- Diff validation: `git diff --check`
- Result: no whitespace errors reported.

These results establish the behaviour exercised by the tests. They do not
prove untested production, security, performance, resilience or operational
properties.

# 11. Known Limitations and Outstanding Work

The following items remain outside the verified implementation baseline or
require further evidence.

| Area | Current position |
|---|---|
| OpenAI adapter | Not implemented in the provider factory. |
| Anthropic adapter | Not implemented in the provider factory. |
| Streaming | Not declared as a supported provider capability. |
| Tool execution | A target architectural capability; not established by the current tests. |
| Memory and retrieval | Target architectural capabilities; not established as implemented by this baseline. |
| Multi-provider synthesis | Not established by the current implementation evidence. |
| Live provider validation | OpenRouter behaviour has been tested with mocks; live integration has not been established by these tests. |
| Persistent diagnostics | Current observation diagnostics are in-memory only. |
| Production telemetry | Durable external sinks and operational monitoring are not established by these tests. |
| Security and authorization | Require dedicated design, implementation and verification evidence. |

These limitations are not automatic rejections of the target architecture.
They are explicit boundaries on what can currently be claimed.

# 12. Architecture Fitness and Verification

The Samuel Foundation should be evaluated through measurable tests rather
than architectural claims alone.

The following fitness areas guide continued development:

1. **Identity independence:** Provider substitution must not change Samuel's
   identity contract.
2. **Dependency boundaries and composition ownership:** The orchestrator
   should depend on provider contracts rather than concrete provider
   implementations. Concrete provider factories and implementations should be
   wired at the composition root. This is a tested boundary, not a claim that
   every core dependency is infrastructure-independent.
3. **Capability contracts:** Providers must satisfy the capability contracts
   they declare.
4. **Provider substitution:** Compatible providers should be replaceable
   behind the same resolver and execution boundaries without changing
   Samuel's identity or requiring orchestrator implementation changes.
5. **Failure isolation:** Observation and telemetry failures must follow
   explicit contracts and must not silently corrupt provider results.
6. **Correlation:** Request, trace and execution identifiers should remain
   consistent across the execution lifecycle.
7. **Version authority:** Runtime and release surfaces must use the canonical
   Atlas version source.
8. **Evidence discipline:** Hypotheses, evidence, tested findings and approved
   decisions must remain distinguishable.

Future verification should expand these fitness areas as new capabilities are
implemented.

# 13. Architecture Governance

The Samuel Foundation follows the PEMTS architecture governance sequence:

**Principles → Decisions (ADRs) → Standards → Implementation → Verification**

This specification describes architectural intent and the observed
implementation baseline. It does not replace formal Architecture Decision
Records.

The following distinctions must be preserved:

- **Hypothesis:** An assumption or proposed explanation requiring evidence.
- **Evidence:** Information that supports or challenges a hypothesis.
- **Tested finding:** A result established within the scope of a test or other
  verification activity.
- **Approved decision:** A formally accepted architectural direction recorded
  through the ADR process.

Implementation evidence does not automatically constitute architectural
approval.

A material change to an accepted architectural decision requires the
appropriate ADR process. Existing accepted decisions remain authoritative
until superseded through that process.

# 14. Development Direction

The Samuel AI Foundation should continue through incremental, verifiable
capability development.

The next stages should focus on:

1. Preserving and strengthening the provider and capability contracts.
2. Completing provider substitution and dependency-boundary verification.
3. Implementing additional provider adapters only when their contracts and
   requirements are clear.
4. Defining explicit contracts before introducing tools, memory or retrieval.
5. Establishing security and authorization boundaries before enabling
   consequential tool execution.
6. Extending observability and operational verification where required.
7. Recording significant architectural choices through ADRs.
8. Updating this specification when implementation evidence changes.

No capability should be treated as complete merely because it appears in the
target architecture.

---

**PEMTS Brothers Ltd**

*Build with purpose. Scale with wisdom. Serve with kindness.*
