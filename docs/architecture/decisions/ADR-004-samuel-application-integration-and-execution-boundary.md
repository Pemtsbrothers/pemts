# ADR-004: Samuel Application Integration and Execution Boundary

- **Status:** Proposed
- **Date:** 2026-11-17
- **Decision owner:** PEMTS Brothers Ltd
- **System:** PEMTS Atlas — Samuel AI Foundation
- **Scope:** Application integration, execution governance, authentication, authorization and tool coordination
- **Related records:** ADR-001, ADR-002, ADR-003
- **Implementation status:** Not implemented as a complete application integration boundary.

---

## 1. Context

PEMTS Atlas contains a developing Samuel AI orchestration foundation intended to provide provider-independent intelligent capabilities to PEMTS applications and development environments.

The existing Samuel foundation includes:

- Request and response contracts.
- An AI orchestration engine.
- Provider adapters and provider abstractions.
- Provider selection and resolution.
- Execution context and correlation identifiers.
- Observation, telemetry and metrics infrastructure.
- A composition function in `src/samuel/composition/createSamuel.js`.

Atlas also has an Express application, API routing structure, JWT authentication middleware and role-based administrative authorization.

However, a complete application-facing execution boundary for Samuel has not yet been established.

Repository inspection identified these gaps:

1. `createSamuel()` exists but is not exported through `src/samuel/index.js`.
2. The composition function currently registers one provider definition and uses default provider selection.
3. No application-facing Samuel service has been established.
4. No public API endpoint currently submits requests for Samuel execution.
5. The existing `/api/samuel` endpoint provides informational data rather than executing AI requests.
6. Authentication establishes user identity and role, but capability-level authorization is not established.
7. Application identity and application-specific permissions are not established in the inspected authentication and user model.
8. Provider errors have structured error codes, but a complete safe HTTP error translation boundary is not established.
9. Response serialization currently does not preserve `traceId`, despite the orchestrator passing it during response construction.
10. Integration between Samuel and the separate PEMTS Universal Tool Gateway (PUTG) has not been established in this repository.

These findings demonstrate that the orchestration foundation and its application integration boundary are separate architectural concerns.

## 2. Proposed Decision

Establish a controlled application-facing integration boundary through which PEMTS applications and authenticated users can access Samuel's authorized capabilities.

The proposed architecture shall preserve these responsibilities:

1. Atlas provides the application-facing integration and security boundary.
2. A Samuel application service translates application requests into Samuel contracts.
3. Samuel remains the primary AI identity and orchestration authority.
4. Provider adapters remain replaceable implementation capabilities.
5. Application business logic and authoritative business records remain within their respective applications.
6. External tool execution must pass through an explicitly authorized tool boundary.
7. Authentication, capability authorization and tool authorization remain separate security responsibilities.

The application integration boundary must not expose internal provider infrastructure as the application's public contract.

## 3. Application-Facing Service Boundary

Establish a stable application-facing service interface between Atlas application routes and the Samuel orchestration engine.

The proposed service is responsible for:

- Receiving validated application requests.
- Establishing the authenticated actor and application context.
- Enforcing applicable capability permissions.
- Constructing a valid `SamuelRequest`.
- Invoking the Samuel orchestration engine.
- Returning a normalized execution result.
- Preserving request and execution correlation.
- Translating operational errors into controlled application-level errors.

The service must not duplicate provider selection, provider execution or orchestration responsibilities already belonging to Samuel.

Applications must not need to import or manipulate internal provider adapters, routers, resolvers or telemetry infrastructure.

### Proposed conceptual interface

```js
samuelService.execute({
    input,
    actor,
    application,
    capabilityRequirement,
    correlation
});
```

This interface is illustrative and remains subject to contract design and verification.

The application service must construct a valid Samuel request rather than pass an arbitrary HTTP request body directly to the orchestrator.

## 4. Atlas HTTP Integration

Atlas may expose Samuel execution through its existing API v1 routing structure.

A proposed endpoint is:

`POST /api/v1/samuel/execute`

The endpoint shall:

1. Require authentication.
2. Validate the incoming request.
3. Establish the authenticated actor from verified authentication context.
4. Determine application context through an approved mechanism.
5. Enforce relevant capability permissions.
6. Submit the request through the Samuel application service.
7. Return a controlled response.
8. Forward operational failures to the appropriate error-handling boundary.

The endpoint and payload are proposed, not approved public API contracts.

Client-supplied identity, administrative role, provider selection and unrestricted tool permissions must not be trusted as authoritative values.

The existing informational Samuel endpoint must remain distinct from the execution interface.

## 5. Authentication and Authorization

Authentication and authorization shall remain separate concerns.

### 5.1 Authentication

The existing Atlas authentication foundation uses JWTs containing user identity information, including:

- User ID.
- Email.
- Role.

The application integration shall rely on verified authentication context rather than accepting user identity from arbitrary request fields.

Application identity must be established through a separately defined and verified mechanism.

### 5.2 Capability Authorization

Samuel execution is proposed to be available to authenticated PEMTS users and authorized applications, subject to explicit capability permissions.

Ordinary AI execution privileges must not automatically grant administrative authority.

Administrative privileges must remain separate from permission to invoke ordinary AI capabilities.

The proposed access model distinguishes:

- User authentication.
- User capability permissions.
- Application identity and application permissions.
- Administrative authority.
- Tool-specific execution permissions.

The implementation mechanism for capability grants remains unresolved and requires further design.

### 5.3 Least Privilege

Users and applications must receive only the capabilities necessary for their authorized activities.

An authenticated user must not automatically receive permission to access every application, provider capability or external tool.

### 5.4 Token and Secret Management

JWT signing and verification must use one authoritative secret configuration source.

A development fallback secret must not silently become a production signing or verification secret.

Token expiration, role changes, revocation and authorization freshness must be considered when defining the production security model.

## 6. Application Isolation and Context Boundaries

PEMTS applications retain responsibility for their business logic and authoritative business records.

Samuel may receive application context only through an explicitly authorized integration boundary.

The proposed architecture shall ensure:

- One application cannot automatically access another application's private context.
- Application context is associated with an authenticated and authorized caller.
- User identity is not inferred from arbitrary client metadata.
- Sensitive application data is not exposed to unrelated providers or tools without authorization.
- Context passed to Samuel is limited to what is necessary for the requested capability.

Atlas must not become an unrestricted central repository for every PEMTS application's business records merely because Samuel requires contextual information.

## 7. Provider Independence

Samuel remains the primary AI identity and orchestration authority.

AI providers are replaceable capabilities used by Samuel.

The application-facing contract must not expose provider-specific request formats or require application changes when an approved provider is substituted.

Provider configuration and provider selection remain responsibilities of the Samuel orchestration boundary.

Applications must not be permitted to bypass established authorization by selecting arbitrary provider implementations through public request payloads.

The composition root and multi-provider composition strategy require further verification before multi-provider application access is claimed.

## 8. Tool Coordination and PUTG Integration

Samuel must not receive unrestricted direct access to PEMTS business systems or external tools.

The proposed architecture uses the PEMTS Universal Tool Gateway (PUTG) as the controlled boundary for authorized tool coordination.

The intended responsibility separation is:

- Samuel determines the capability or tool assistance required.
- Atlas and the applicable authorization boundary establish whether the operation is permitted.
- PUTG coordinates authorized tool execution through its defined contracts.
- The relevant application remains authoritative for its business records and operations.

Tool execution must be subject to explicit permission, validation and applicable approval requirements.

The precise Samuel-to-PUTG contract, authentication mechanism, execution identity, approval model and error semantics remain unresolved.

This ADR does not establish that PUTG is already integrated with Samuel.

## 9. Error Handling and Execution Correlation

Application integration must preserve the distinction between internal execution errors and public API error responses.

Provider errors may include authentication, rate limiting, timeout, request, bad-response and configuration failures.

These internal classifications should be translated into controlled application-level responses.

Public responses must not disclose:

- Provider credentials.
- Secret configuration.
- Internal stack traces.
- Sensitive upstream response content.
- Unnecessary implementation details.

The integration contract should preserve relevant correlation identifiers across:

- Application requests.
- Samuel requests.
- Samuel execution contexts.
- Lifecycle observations.
- Telemetry records.
- Application responses.

The current response serialization behaviour must be reviewed because `traceId` is passed during response construction but is not currently included in `SamuelResponse.toJSON()`.

Any change to the request or response contracts requires explicit compatibility assessment.

## 10. Security Considerations

The integration boundary must be designed around:

1. Authentication before execution.
2. Explicit capability authorization.
3. Least-privilege access.
4. Application isolation.
5. Provider independence.
6. Tool-level authorization.
7. Safe error translation.
8. Controlled context exposure.
9. Secure token and secret management.
10. Observable execution without exposing sensitive information.

An administrator role must not be treated as a substitute for a complete capability authorization model.

Likewise, ordinary permission to use Samuel must not imply permission to execute arbitrary external tools or access unrelated application data.

## 11. Consequences

### Positive consequences

- PEMTS applications gain a consistent integration boundary.
- Samuel remains independent of application-specific business logic.
- Provider substitution remains transparent to consuming applications.
- Authentication and capability authorization become distinguishable responsibilities.
- Tool execution can be governed through a controlled gateway.
- Application context and business data remain within their respective ownership boundaries.
- Execution correlation can be preserved across application and orchestration layers.
- The architecture can expand without requiring every application to implement its own AI provider integrations.

### Trade-offs and limitations

- A new application service boundary introduces an additional contract to maintain.
- Capability-level authorization requires further design and implementation.
- Application identity is not yet established in the inspected authentication model.
- Provider composition must be assessed before multi-provider application access is claimed.
- PUTG integration requires a separate contract and compatibility assessment.
- Error translation and correlation improvements may require request or response contract changes.
- The architecture does not establish a complete multi-tenant control plane, subscription system or universal workflow engine.

## 12. Implementation and Verification Requirements

Before claiming the integration boundary is implemented, verification should establish:

### Application boundary

- Applications can invoke Samuel through the approved service contract.
- Application routes do not depend on internal provider implementation details.
- Invalid requests are rejected before execution.

### Authentication and authorization

- Unauthenticated requests are rejected.
- Authenticated users without the required capability are rejected.
- Authorized users can invoke permitted capabilities.
- Administrative privileges remain separate from ordinary AI execution privileges.
- Application context cannot be forged through client-supplied identity fields.

### Provider independence

- Provider substitution does not require application contract changes.
- Provider-specific implementation details remain behind the orchestration boundary.
- Provider resolution and execution failures are handled consistently.

### Tool governance

- Unauthorized tool operations are rejected.
- Authorized tool operations pass through the approved PUTG contract.
- Tool execution results and failures remain correlated with the originating request.

### Correlation and error handling

- Request, trace and execution identifiers remain correlated.
- Public errors do not disclose secrets or internal stack traces.
- Response serialization preserves the approved correlation contract.

Verification results must be recorded separately from formal architectural approval.

No implementation completion or test results are claimed by this proposal.

## 13. Unresolved Questions

The following questions require further investigation before implementation:

1. What is the authoritative application identity model?
2. Should application credentials be separate from user JWTs?
3. Where should capability grants be stored and evaluated?
4. Should permissions be assigned to users, applications or both?
5. What is the minimum stable public Samuel service contract?
6. Should Samuel support multiple provider definitions through the public composition root?
7. What exact contract should govern Samuel-to-PUTG requests?
8. Which tool operations require explicit human approval?
9. How should role changes and token revocation affect existing sessions?
10. What compatibility strategy should govern future request and response contract changes?

These questions must not be treated as already resolved by this proposal.

## 14. Related Records

- ADR-001: Bounded Observation Diagnostic Retention.
- ADR-002: Canonical Platform Versioning and Release Metadata.
- ADR-003: Correlated Execution Lifecycle and Failure Classification.
- Samuel AI Foundation: `docs/architecture/samuel-ai-foundation.md`
- Samuel composition: `src/samuel/composition/createSamuel.js`
- Samuel request contract: `src/samuel/contracts/request.js`
- Samuel response contract: `src/samuel/contracts/response.js`
- Samuel orchestrator: `src/samuel/core/orchestrator.js`
- Atlas authentication: `src/middleware/authMiddleware.js`
- Atlas authorization: `src/middleware/adminMiddleware.js`

---

**PEMTS Brothers Ltd**

*Build with purpose. Scale with wisdom. Serve with kindness.*
