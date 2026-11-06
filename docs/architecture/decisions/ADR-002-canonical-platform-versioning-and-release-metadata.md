# ADR-002: Canonical Platform Versioning and Release Metadata

- **Status:** Accepted
- **Date:** 2026-11-05
- **Decision owners:** PEMTS Brothers Ltd / PEMTS Platform governance

## Context

The platform version appeared in several places, including package metadata,
runtime configuration, API responses, Swagger documentation, company metadata,
the public homepage, and release documentation.

Independent version strings create drift and make it difficult to identify
the actual platform release.

Atlas v0.7.0 is the current recorded release. Its historical tag and release
commit must remain unchanged.

## Decision

1. `package.json` is the canonical source of the Atlas platform version.
2. `package-lock.json` must remain synchronized with `package.json`.
3. Runtime configuration exposes the version through `config.version`.
4. API responses and Swagger use the runtime configuration.
5. Company metadata must not maintain a duplicate platform version.
6. The public homepage renders its version dynamically.
7. Release documentation must accurately reflect the release lifecycle.
8. Git tags identify exact approved release commits.
9. Samuel component identity versioning remains independent of Atlas versioning.
10. A version consistency script and architecture tests verify these rules.

## Release procedure

1. Agree on release scope and version.
2. Update `package.json` and synchronize the lockfile.
3. Update release documentation and changelog.
4. Run version consistency checks and architecture tests.
5. Review the complete diff.
6. Approve and commit the release checkpoint.
7. Create the release tag against the approved commit.
8. Push the approved commit and tag.

## Historical release integrity

Atlas v0.7.0 remains the current recorded release until a later release is
formally approved. Its historical tag and commit must not be rewritten.

## Consequences

Platform version changes have one canonical origin. Runtime surfaces remain
consistent, while Samuel's component identity version remains independently
governed.
