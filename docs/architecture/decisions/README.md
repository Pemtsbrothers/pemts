# Architecture Decision Records (ADRs)

## PEMTS Atlas Architecture Governance

This directory contains the formal Architecture Decision Records (ADRs) for
PEMTS Atlas.

ADRs document significant architectural decisions, their context, rationale,
consequences, and supporting evidence.

They provide a traceable record of why the architecture is designed and
governed in a particular way.

---

## 1. Governance Principles

PEMTS architecture decisions follow the PEAR governance approach:

**Principles → Decisions (ADRs) → Standards → Implementation → Verification**

The following principles apply:

- Architectural principles guide decisions.
- Decisions must have explicit context and rationale.
- Implementation must not silently redefine an accepted decision.
- Significant architectural changes require documented justification.
- Hypotheses must remain distinguishable from evidence and verified findings.
- Implementation evidence does not automatically constitute architectural
  approval.
- Decisions must be reviewed against their consequences and constraints.

ADRs provide architectural traceability. They do not replace implementation
tests, security reviews, or release approval.

## 2. ADR Numbering

ADRs use sequential identifiers:

- ADR-001
- ADR-002
- ADR-003
- ADR-004

Rules:

1. Assign the next available number to each new ADR.
2. Never reuse an ADR number.
3. Keep the number when an ADR is superseded or rejected.
4. Use descriptive filenames.
5. Keep historical decisions in the repository.

Recommended filename:

`ADR-NNN-short-decision-title.md`

Example:

`ADR-001-bounded-observation-diagnostic-retention.md`

## 3. ADR Status Lifecycle

Every ADR must declare its current status.

| Status | Meaning |
|---|---|
| Proposed | Under consideration; not an approved decision. |
| Accepted | Formally approved and governing the relevant architecture. |
| Rejected | Considered but not approved. |
| Superseded | Replaced by a later accepted decision. |

A proposed ADR must not be presented as an established architectural rule.

An accepted ADR remains part of the decision history even if a later decision
supersedes it.

## 4. Required ADR Sections

Each ADR should contain the following sections:

### Metadata

- ADR number and title
- Status
- Date
- Decision owner
- System or architectural scope
- Related implementation and verification references, where applicable

### Context

Describe the problem, constraints, relevant architecture, and circumstances
that require a decision.

### Decision

State the chosen approach clearly and precisely.

### Consequences

Record positive outcomes, trade-offs, limitations, and risks.

### Evidence and Verification

Where implementation exists, record the relevant code references, tests,
verification results, and implementation commit.

Distinguish between:

- Hypothesis: an assumption or proposed explanation.
- Evidence: information supporting or challenging a hypothesis.
- Tested finding: a result established through verification.
- Approved decision: a formally accepted architectural direction.

Do not present a hypothesis as a tested finding.

### Related Records

Link relevant architecture documents, earlier ADRs, implementation records,
and superseding decisions.

## 5. Decision Approval and Changes

- A decision becomes authoritative only when its ADR is marked Accepted
  through the appropriate approval process.
- Implementation must remain consistent with accepted decisions.
- A change that materially alters an accepted decision requires a new ADR.
- The new ADR must identify the earlier decision it supersedes.
- The earlier ADR must be retained and marked Superseded.
- Rejected and superseded decisions must not be deleted merely because they
  are no longer current.

Minor editorial corrections that do not change the decision may be made
without creating a new ADR.

## 6. Implementation and Verification

An accepted decision and its implementation are separate records of progress.

An ADR may be accepted before implementation is complete.

When implementation is claimed as complete, supporting evidence should be
recorded, including:

- Relevant implementation files
- Relevant tests
- Test execution results
- Commit references
- Known limitations

A passing test suite verifies the tested behaviour within its scope. It does
not automatically prove every architectural property.

## 7. ADR Register

| Identifier | Decision | Status | Date |
|---|---|---|---|
| ADR-001 | Bounded Observation Diagnostic Retention | Accepted | 2026-11-02 |
| ADR-002 | Canonical Platform Versioning and Release Metadata | Accepted | 2026-11-05 |
| ADR-003 | Correlated Execution Lifecycle and Failure Classification | Proposed | 2026-11-16 |
| ADR-004 | Samuel Application Integration and Execution Boundary | Proposed | 2026-11-17 |

### ADR-001

[Bounded Observation Diagnostic Retention](./ADR-001-bounded-observation-diagnostic-retention.md)

Defines the bounded, in-memory retention policy for failed observer results
within Samuel's orchestrator.

### ADR-003
[Correlated Execution Lifecycle and Failure Classification](./ADR-003-correlated-execution-lifecycle-and-failure-classification.md)

Proposes a correlated execution lifecycle for Samuel, including provider
resolution timing, immutable execution context snapshots and explicit
failure-stage classification. This proposal remains subject to formal
architectural approval.

### ADR-004

[Samuel Application Integration and Execution Boundary](./ADR-004-samuel-application-integration-and-execution-boundary.md)

Proposes a controlled application-facing integration boundary for Samuel,
including authentication, capability authorization, application isolation,
provider independence, safe error handling and future PUTG coordination.
This proposal remains subject to formal architectural approval.

## 8. Review and Maintenance

This directory is the historical record of PEMTS architectural decisions.

When adding an ADR:

1. Review existing decisions for conflicts or dependencies.
2. Assign the next available identifier.
3. Document the context and alternatives considered where relevant.
4. State the decision and its consequences.
5. Identify assumptions, evidence, and verification separately.
6. Obtain the required approval before marking it Accepted.
7. Update the ADR register.
8. Commit the decision record with a meaningful Git commit message.

Architecture governance should evolve through explicit decisions and evidence,
not undocumented implementation changes.

---

**PEMTS Brothers Ltd**

*Build with purpose. Scale with wisdom. Serve with kindness.*
