# Security Phase 89 — Synthetic Auth & Admin Approval Lifecycle

**Status: ISOLATED BRANCH TESTS PASS; PRODUCTION NOT CERTIFIED**

- Branch: `security/auth-approval-lifecycle-phase89`
- Tested commit: `3329fc03046c7323a7c84f877ad9ef0e4d5c6ff1`
- CI run #6: https://github.com/santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-/actions/runs/51743109990
- Evidence artifact: https://github.com/santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-/actions/runs/51743109990/artifacts/17831282665

## Verified in Firestore Emulator

Phase 89 synthetic lifecycle suite: **7 passing**. Existing security regression suites also passed in the same workflow (reported suite totals: 18, 16, 7, 21, 8, and 8 passing).

Scenarios covered include:
- Owner/Agent self-registration yields pending, inactive profiles.
- Self-approval or self-promotion is denied.
- Trusted active Admin can approve profile records.
- Approved users can submit a listing in pending/unverified state.
- Unapproved owner cannot create a listing.
- Client cannot create or modify Admin provisioning records.

The test was adjusted to read pending listing records through the trusted Admin context because property reads are restricted to approved listings or Admin access under the current draft Rules. This preserves the access boundary rather than loosening Rules to satisfy the test.

## Dependency audit note

The workflow captured npm audit output: **28 vulnerabilities** (1 low, 15 moderate, 11 high, 1 critical). This remains a separate dependency remediation issue; do not use `npm audit fix --force` or infer dependency safety from passing Rules tests.

## Scope and limitations

- Synthetic data and Firestore Emulator only; no production Firebase Rules/Auth/Storage or live data were changed.
- This CI result does not certify production deployment, website end-to-end flows, trusted server/Admin publication wiring, data schema compatibility, migration safety, backup/restore, rollback, or customer-facing privacy.
- Production remains **NO-GO / NOT READY** until the full Rules/Auth/Storage review, live schema verification, trusted publication boundary, migration dry-run, backup/restore/rollback evidence, regression checks, and owner approval are complete.
