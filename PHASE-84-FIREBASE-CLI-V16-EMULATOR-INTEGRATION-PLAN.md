# Phase 84 — Firebase CLI v16 Emulator Integration Plan

## Objective
Move beyond Phase 82's basic install/help smoke checks and exercise the repository's existing Firestore Rules emulator suites using Firebase CLI v16.0.1 in an isolated CI runner.

## Safety / isolation
- Branch: `security/firebase-cli-v16-emulator-phase84`
- CLI v16.0.1 is installed with `--no-save --ignore-scripts` only in the ephemeral GitHub Actions runner.
- The workflow compares the tracked package manifest to a pre-install snapshot.
- No package upgrade or lockfile is committed.
- No production Firebase project, credentials, customer/property data, Rules, Auth, Storage, or production deployment is touched.

## Test coverage
- `npm run test:rules` runs the Firestore Rules emulator suite.
- `npm run test:phase2-proposal` runs the Phase 2 draft Rules proposal emulator suite.
- Migration dry-run, synthetic inventory fixture, migration-gate, and public projection regression suites run afterward.
- CI captures npm audit JSON and `npm explain tar` output as an artifact.

## Interpretation
A successful run is a candidate compatibility signal for the existing local emulator and security tests under Firebase CLI v16. It does not validate production configuration, live schema coverage, every app workflow, or full CLI compatibility. Review logs and artifact before any dependency decision.

## Production status
**NO-GO / NOT READY.** Keep all changes isolated. Merge/deploy requires broader application integration testing, full Rules/Auth/Storage review, migration and rollback evidence, and owner signoff.
