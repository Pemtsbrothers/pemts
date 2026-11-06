# PEMTS Atlas v0.7.0

## Identity & Experience

Atlas v0.7.0 introduces the first user identity and profile foundation for the PEMTS Platform.

## Highlights

- User Profile foundation
- Display Name
- Username
- Avatar
- Bio
- `GET /users/me`
- `PATCH /users/me`
- SQLite profile migration
- Migration tracking through `schema_migrations`
- Improved profile validation
- Improved user account validation
- Swagger documentation for profile management
- Database migration CLI

## Developer Commands

```bash
npm run users:list
npm run users:admin -- email
npm run users:role -- email role
npm run users:delete -- email
npm run db:migrate
```


## Release record

- **Release date:** 13 August 2026
- **Release tag:** `v0.7.0`
- **Release commit:** `2e9a0815cb7c33149dd84fbb9c47602e7ab797d7`
- **Release identity:** PEMTS Atlas — Identity and Experience
