# PEMTS Platform

> **Building for Africa. Impacting the World.**

**Build with purpose. Scale with wisdom. Serve with kindness.**

PEMTS Brothers Ltd is building a technology platform focused on creating
scalable digital solutions that promote peace, calmness, kindness, and
mentorship.

PEMTS Atlas is the platform's evolving technical foundation, combining a
backend application with a modular architecture for future AI capabilities.

---

## 1. Project Overview

PEMTS Atlas is designed around maintainability, modularity, security, and
progressive development.

The repository currently contains two major technical areas:

### PEMTS Backend Platform

The existing Node.js and Express.js application provides REST API
functionality, authentication, user management, project and service
management, database integration, and API documentation.

### Samuel AI Architecture

Samuel is the primary AI identity and orchestration architecture within
PEMTS.

Its modular implementation includes provider abstractions, capability
selection, execution context, observation, telemetry, and orchestration.

Samuel is designed to coordinate external AI providers and capabilities
without making its identity dependent on a particular provider.

The Samuel AI Foundation remains an evolving architecture specification.
Not every capability described in its long-term design is currently
integrated into the Express application.

---

## 2. Project Version

**Platform:** PEMTS Atlas
**Version:** 0.7.0

**Version authority:** `package.json` is the canonical source for the PEMTS Atlas platform version. Runtime configuration, API responses, Swagger, and the public homepage derive their version from it. See `VERSION.md` and ADR-002.
**License:** MIT

See [VERSION.md](./VERSION.md) for the project version record.

See [CHANGELOG.md](./CHANGELOG.md) and
[RELEASE_NOTES.md](./RELEASE_NOTES.md) for release history and notes.

---

## 3. Current Backend Capabilities

The backend documentation identifies the following capabilities:

- REST API
- User registration and authentication
- JWT-based authentication
- Role-based access control
- User profile management
- Dashboard API
- Project management API
- Service management API
- SQLite database integration
- Database initialization and migration support
- Request validation
- Centralized error handling
- Security middleware
- Swagger API documentation
- Versioned API routes

### Security Components

The application uses:

- Helmet
- CORS
- Express Rate Limit
- JSON Web Tokens
- Password hashing with bcrypt
- Request validation middleware
- Role-based authorization

These are application components, not a substitute for a complete security
audit or production security assessment.

---

## 4. Samuel AI Architecture

Samuel is the primary AI identity and orchestration layer of PEMTS.

The governing architectural principle is:

> **Samuel remains Samuel. External models and services are capabilities
> that Samuel can coordinate.**

The current source tree includes:

- Provider interfaces and adapters
- Provider factories and configuration
- Provider selection and resolution
- Capability requirements
- Execution context
- Request, trace, and execution identifiers
- Observation events and observer registry
- Telemetry services and sinks
- In-memory metrics collection
- Orchestration and response contracts

The architecture is intended to support provider independence and progressive
capability integration.

### Current implementation notes

- Samuel has a public module entry point at `src/samuel/index.js`.
- The orchestrator is implemented in `src/samuel/core/orchestrator.js`.
- Observation diagnostics use bounded in-memory retention.
- Telemetry and metrics include in-memory implementations.
- The Express application does not currently mount Samuel as an HTTP API.

The broader Samuel architecture is documented separately and remains subject
to ongoing implementation and verification.

Read the [Samuel AI Foundation](./docs/architecture/samuel-ai-foundation.md).

---

## 5. Technology Stack

| Area | Technology |
|---|---|
| Runtime | Node.js |
| Backend framework | Express.js |
| Language | JavaScript |
| Module system | CommonJS |
| Database | SQLite |
| Authentication | JWT |
| Password hashing | bcrypt |
| API documentation | Swagger / OpenAPI |
| Security | Helmet, CORS, Express Rate Limit |
| Testing | Node.js built-in test runner |
| Version control | Git and GitHub |

---

## 6. Repository Structure

```text
pemts/
├── database/
│   └── README.md
├── docs/
│   ├── architecture.md
│   ├── roadmap.md
│   └── architecture/
│       ├── samuel-ai-foundation.md
│       └── decisions/
│           ├── README.md
│           └── ADR-001-bounded-observation-diagnostic-retention.md
├── public/
├── scripts/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   └── samuel/
│       ├── capabilities/
│       ├── composition/
│       ├── context/
│       ├── contracts/
│       ├── core/
│       ├── metrics/
│       ├── observation/
│       ├── providers/
│       ├── resolution/
│       ├── routing/
│       ├── selection/
│       └── telemetry/
├── tests/
│   └── architecture/
├── .env.example
├── CHANGELOG.md
├── package.json
├── ROADMAP.md
├── RELEASE_CHECKLIST.md
├── RELEASE_NOTES.md
└── VERSION.md
```

This is a representative overview. Individual directories contain additional
implementation files.

---

## 7. Getting Started

### Requirements

- Node.js
- npm
- Git

### Clone the repository

```bash
git clone https://github.com/Pemtsbrothers/pemts.git
cd pemts
```

### Install dependencies

```bash
npm install
```

### Configure the environment

Create a local environment file from the example:

```bash
cp .env.example .env
```

The example currently provides:

```env
PORT=3000
NODE_ENV=development
```

Keep secrets and local credentials out of version control.

### Start the application

```bash
npm start
```

### Start in development mode

```bash
npm run dev
```

The application uses port 3000 by default through the supplied environment
configuration.

---

## 8. API Access

When the application is running:

**Application**

```text
http://localhost:3000
```

**Swagger documentation**

```text
http://localhost:3000/api-docs
```

**Versioned API**

```text
http://localhost:3000/api/v1
```

**Legacy API routes**

```text
http://localhost:3000/api
```

Swagger provides the API documentation generated by the application.

---

## 9. Developer Commands

The repository provides the following npm commands:

| Command | Purpose |
|---|---|
| `npm start` | Start the application |
| `npm run dev` | Start in Node.js watch mode |
| `npm run users:list` | List users |
| `npm run users:admin -- email` | Promote a user to admin |
| `npm run users:role -- email role` | Change a user's role |
| `npm run users:delete -- email` | Delete a user |
| `npm run db:migrate` | Run database migrations |

Use administrative commands carefully, especially when working with
non-development databases.

---

## 10. Architecture Tests

Architecture tests are located in:

```text
tests/architecture/
```

Run them directly with Node.js:

```bash
node --test tests/architecture/*.test.js
```

The repository's current `npm test` script is still a placeholder. The
command above is the direct architecture test command.

Tests provide evidence for the behaviours they cover; they do not
automatically establish that every architectural requirement has been
verified.

---

## 11. Architecture Governance

PEMTS follows a governed approach to architectural development:

**Principles → Decisions → Standards → Implementation → Verification**

Significant architectural decisions are documented as Architecture Decision
Records (ADRs).

ADRs preserve:

- Decision context
- Approved direction
- Architectural rationale
- Consequences and trade-offs
- Implementation references
- Verification evidence

### Current Architecture Decision

**ADR-001: Bounded Observation Diagnostic Retention**

This decision establishes a bounded, in-memory mechanism for retaining
failed observer results in Samuel's orchestrator.

[Read ADR-001](./docs/architecture/decisions/ADR-001-bounded-observation-diagnostic-retention.md).

For the ADR process and governance rules, see
[Architecture Decision Records](./docs/architecture/decisions/README.md).

---

## 12. Roadmap and Project Documentation

The following documents provide additional project information:

- [Project Roadmap](./ROADMAP.md)
- [Architecture Overview](./docs/architecture.md)
- [Samuel AI Foundation](./docs/architecture/samuel-ai-foundation.md)
- [Architecture Decisions](./docs/architecture/decisions/README.md)
- [Changelog](./CHANGELOG.md)
- [Release Notes](./RELEASE_NOTES.md)
- [Version Record](./VERSION.md)
- [Release Checklist](./RELEASE_CHECKLIST.md)

Planned capabilities and architecture proposals should not be interpreted as
completed or deployed features.

---

## 13. Engineering Principles

PEMTS development follows these engineering principles:

1. Preserve architectural intent.
2. Keep implementation modular and maintainable.
3. Avoid unnecessary coupling to external providers.
4. Introduce capabilities incrementally.
5. Verify changes with appropriate tests.
6. Document significant architectural decisions.
7. Preserve implementation and decision history.
8. Distinguish assumptions from verified evidence.
9. Prioritize security and responsible system design.

Implementation must not silently redefine accepted architecture decisions.

---

## 14. Contributing

PEMTS is under active development.

Contributions should preserve existing architecture and follow the project's
engineering and documentation conventions.

Significant architectural changes should be discussed and recorded through
the ADR process before implementation is treated as an approved change.

---

## 15. License

This project is licensed under the MIT License.

See [LICENSE](./LICENSE).

---

## 16. Ownership

**PEMTS Brothers Ltd**

Founder: Peter Talabi

---

**Building for Africa. Impacting the World.**
