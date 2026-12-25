# Phase 66 — Phase 64 CI Closure and Dependency Risk Follow-up

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`

## Phase 64 CI results

Latest CI runs on test-import fix commit `ec0c6937a45e2350b54279a4a65484241a499a6f` have completed:

- Consolidated Security CI `51704084225` — SUCCESS
- Firestore Rules Emulator `51704084211` — SUCCESS
- Public Projection `51704084188` — SUCCESS
- Migration Gate `51704084279` — SUCCESS

Consolidated test log reports suite counts of 18, 16, 7, 21, 8, and 8 passing (78 reported passing tests across the six test suites; this is the sum of suite output counts, not a unique-case audit).

## Dependency and reproducibility concerns surfaced

The successful consolidated workflow's dependency install reports:
- 706 packages audited
- 33 vulnerabilities: 1 low, 20 moderate, 11 high, 1 critical
- Deprecation notices for packages including tar, glob, and uuid
- A Node.js 20 deprecation warning for Actions v4 runners now executing on Node.js 24

Current `package.json` uses semver ranges for Firebase / Firebase Tools / Mocha and the workflow runs `npm install`. The repository has no tracked `package-lock.json` at this branch snapshot, so CI dependency resolution is not pinned/reproducible and the exact advisory-to-package mapping remains unreviewed.

## Next safe remediation

Create and review a committed lockfile on this security branch, switch CI to `npm ci`, run `npm audit --json` and map direct/transitive advisories before targeted compatible upgrades. Avoid blind `npm audit fix --force` because it may introduce breaking changes into emulator tests. Then rerun all four workflows.

## Safety boundary

This report is branch-only. No production Firebase Rules, Auth, Storage, live records, or website deployment was changed. CI success proves these local/emulator suites passed; it is not a production security certification. Production remains **NO-GO / NOT READY** pending live schema verification, complete rules/auth/storage review, trusted server-side publication, migration/backup/rollback evidence, integration regression, and owner approval.
