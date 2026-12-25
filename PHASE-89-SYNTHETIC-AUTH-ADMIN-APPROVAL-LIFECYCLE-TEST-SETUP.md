# Phase 89 — Synthetic Auth/Profile and Admin Approval Lifecycle Test Setup

## Isolated branch
`security/auth-approval-lifecycle-phase89`, based on `security/app-boundary-synthetic-phase87`.

## Added test and CI
- Test file: `tests/auth-approval-lifecycle.phase89.test.js`
- Workflow: `.github/workflows/auth-approval-lifecycle-phase89.yml`
- Test commit: `5385cd0148212d1e2f2b1a93626a981c57fbc212`
- Workflow commit: `f485bd78c050b6595ac7715bbf9127edd8d1e9df`

## Intended coverage
Synthetic rules-unit-testing identities and fixture-only records check:
- Owner/Agent self-registration is pending and inactive.
- Users cannot self-approve, self-activate, or change their own role/verification flags.
- Only a trusted active Admin record can approve an owner/agent.
- Approved owner/agent may submit a listing only in pending, unverified state.
- Pending owner cannot create a listing.
- Client cannot create or alter admin provisioning records.

## Important test boundary
This suite uses Firebase Rules Unit Testing's authenticated contexts (UID/claims simulated) and Firestore Emulator—not Firebase Authentication's actual email/password registration, OTP/email verification, or password-reset flows. It tests authorization policy lifecycle, not production Auth implementation or full website integration.

## CI status
Workflow and test are committed. Run lookup for the test and workflow commits did not return a run at the time this report was created. **CI is pending/unverified; do not claim PASS.**

## Production status
**NO-GO / NOT READY.** Isolated test branch only. No production Firebase Rules/Auth/Storage, data, or website changed; no production deployment.
