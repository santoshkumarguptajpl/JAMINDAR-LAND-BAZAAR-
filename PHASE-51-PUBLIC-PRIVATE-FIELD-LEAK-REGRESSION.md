# Phase 51 — Public/Private Field-Leak Regression Coverage

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Commit: `6c7c5c3e6f56f4238cbb00bde8b10c5875c98947`

## Change
Expanded `tests/firestore.phase2.proposal.test.js` with a synthetic negative test against the isolated Phase 2 Rules proposal. It now checks that Admin-created public property projections reject known private fields:
- seller/contact/owner phone and seller email
- exact address
- khata and plot identifiers
- private document and identity-document URLs
- internal notes
- assigned agent and admin identifiers

The test builds only synthetic records and expects each write to fail under the proposal's public-field allowlist.

## Scope and limitations
- No live Firebase access, real user/property data, production Rules publishing, or migration was performed.
- The proposal remains separate from `firebase.json`; it is not the active Rules file.
- This is a regression-test addition only. Tests have not been executed in this phase; GitHub Actions status must be checked separately.
- Rules cannot redact individual fields from a document read. Legacy/mixed documents must be schema-inventoried and split into reviewed public projections and private records before any rollout.
- Owner/agent private-record authorization and existing UI compatibility remain open review items.

## Gate
**Production NO-GO / NOT READY.** A passing emulator run would validate this draft fixture only, not prove deployed rules, schema coverage, Storage security, migration safety, rollback readiness, or production approval.
