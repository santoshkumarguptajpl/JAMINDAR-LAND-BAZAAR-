# Phase 82 — Firebase CLI v16 Compatibility Candidate

## Goal
Evaluate Firebase CLI v16.0.1 as an isolated candidate following Phase 80's dependency-tree evidence that vulnerable `tar` versions occur in the current Firebase CLI dependency chain.

## Isolation and safety
- Branch: `security/firebase-tools-v16-compat-phase82`
- Candidate CLI is installed with `npm install --no-save --ignore-scripts firebase-tools@16.0.1` only inside a disposable GitHub Actions runner.
- No dependency version upgrade or lockfile is committed as a project change.
- Workflow checks that tracked `package.json` remains unchanged.
- No production Firebase credentials, live data, Rules, Auth, Storage, or production deployment are used or changed.

## CI checks
1. Install declared project dependencies under Node.js 22.
2. Install CLI v16.0.1 in the disposable runner.
3. Verify manifest unchanged.
4. Run `firebase --version` and `firebase emulators:exec --help` smoke checks.
5. Capture `npm explain tar` and `npm audit --json` evidence.
6. Run existing `npm run test:security-ci` regression suites.
7. Upload the dependency tree, audit report, and temporary lockfile as a short-retention artifact.

## Acceptance / interpretation
A successful run establishes only that this isolated CLI candidate installs, passes the basic CLI smoke checks, and passes the current security regression suites. It does not establish complete Firebase CLI compatibility, production readiness, a clean npm audit, or a security certification. The exact resolved `tar` versions and audit findings must be reviewed from the run artifact before recommending an upgrade.

## Next decision
If CI passes, inspect the artifact and plan broader Firebase emulator integration checks plus application workflow compatibility testing. If CI fails, triage on this branch only. Do not use `npm audit fix --force` on the main branch or merge/deploy without compatibility review, full Rules/Auth/Storage coverage, migration and rollback evidence, and owner approval.

## Production status
**NO-GO / NOT READY.** This is a candidate-only security experiment; production remains unchanged.
