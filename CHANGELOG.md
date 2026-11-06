# Changelog

All notable changes to the PEMTS Platform will be documented in this file.

This project follows a structured release process where each version builds upon the previous one.

---

# [0.7.0] - 2026-08-13

### Added
- User profile foundation with display name, username, avatar, and biography.
- Authenticated `GET /users/me` and `PATCH /users/me` endpoints.
- Profile database migration and migration tracking.
- Migration CLI support.

### Improved
- Profile validation and API documentation.
- Identity and user experience foundations.

**Release tag:** `v0.7.0`
**Release commit:** `2e9a0815cb7c33149dd84fbb9c47602e7ab797d7`

# [0.6.1] - 2026-07-31 (Atlas)

## Added

- REST API foundation
- JWT Authentication
- User Registration
- User Login
- Role-Based Access Control (Admin/User)
- Dashboard API
- Project Management API
- Service Management API
- SQLite database integration
- Swagger UI documentation
- OpenAPI 3.0 specification
- Standard API response utility
- Async error handler
- Input validation middleware
- Security middleware
- Versioned API (`/api/v1`)

## Improved

- Project folder structure
- API response consistency
- Authentication workflow
- Error handling
- Route organization
- Version management
- Swagger documentation
- README documentation

## Security

- Helmet
- CORS
- Express Rate Limit
- JWT Authentication
- Request Validation
- Role Authorization

## Fixed

- Route registration issues
- Swagger configuration
- Validator imports
- Response utility consistency
- Controller naming alignment

## Release Notes

Atlas v0.6.1 establishes the backend foundation of the PEMTS Platform. This release introduces authentication, documentation, security, and a scalable architecture that will support future development.

## Next Release

**Atlas v0.7.0**

Planned features:

- User Identity System
- Display Name
- Legal Name
- User Profiles
- Email Verification
- Password Reset
- User Preferences

---

# [0.1.0] - 2026-07-01

## Added

- Initial project structure
- Express.js server
- Azure App Service foundation
- Git repository
- Project documentation
