# Phase 87 — Synthetic Application Boundary Regression Added

## Isolated branch
`security/app-boundary-synthetic-phase87` (based on Phase 84 candidate branch)

## Changes
- Added `tests/app-boundary-synthetic.phase87.test.js` with synthetic-only property/rental fixtures.
- Tests exercise the public projection helper against seller/contact phone, exact address, parcel IDs, documents, internal owner/agent/admin IDs, private notes and client-controlled approval flags.
- Added `.github/workflows/app-boundary-synthetic-phase87.yml` to run the new test and full existing security regression suite on Node 22, capture npm audit JSON, and upload evidence.
- Commits: test `702bd94b373a9555560aceb1c16cd6c26ed1ee38`; workflow `d9696670b7b57a20cfa35b72d4c37abff588b7cc`.

## CI status
Workflow file and test are committed to the isolated branch. The GitHub run lookup for the workflow commit returned no push-triggered run at this time; therefore **Phase 87 CI is not yet verified**. Do not treat this phase as passing until Actions run and logs/artifact are inspected.

## Test scope limitation
These are synthetic field-boundary/projection checks, not real Firebase Auth, trusted admin publication, or live app end-to-end tests. The current projection helper only shapes data; trusted server/Admin authorization must gate publication.

## Production status
**NO-GO / NOT READY.** No production data, Firebase Rules/Auth/Storage, or live website changed. No dependency upgrades were committed.
