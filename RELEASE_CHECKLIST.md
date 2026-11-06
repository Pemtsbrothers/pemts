# PEMTS Atlas Release Checklist

Use this checklist for each proposed platform release.

## Release identity

- [ ] Release version: `vX.Y.Z`
- [ ] Release name/theme:
- [ ] Release date:
- [ ] Scope approved.
- [ ] Related architecture decisions reviewed.

## Version authority

- [ ] `package.json` contains the approved version.
- [ ] `package-lock.json` matches `package.json`.
- [ ] Runtime configuration reads the package version.
- [ ] API responses use the canonical version.
- [ ] Swagger uses the canonical version.
- [ ] Public homepage displays the canonical version.
- [ ] Company metadata contains no duplicate platform version.
- [ ] Samuel component identity version remains independently governed.

## Documentation

- [ ] README.md reviewed.
- [ ] VERSION.md updated.
- [ ] CHANGELOG.md updated.
- [ ] RELEASE_NOTES.md updated.
- [ ] ROADMAP.md updated.
- [ ] Relevant ADRs and architecture indexes updated.

## Verification

- [ ] `npm run version:check`
- [ ] `node --test tests/architecture/*.test.js`
- [ ] Relevant application tests executed.
- [ ] `git diff --check`
- [ ] Full diff reviewed.
- [ ] No unapproved architecture changes.

## Release approval

- [ ] Release checkpoint approved.
- [ ] Commit created.
- [ ] Git tag created against the approved commit.
- [ ] Commit and tag pushed.
- [ ] Release record verified.
