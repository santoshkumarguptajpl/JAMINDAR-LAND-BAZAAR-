# Phase 58 — Consolidated Security CI Test Inventory

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Scope: Repository CI inventory and orchestration only. Synthetic tests; no live Firebase operations or production deployment.

## Existing test case inventory (source count)
Counted explicit Mocha `it(...)` cases in repository test files:
| Suite/file | Cases | Scope |
|---|---:|---|
| `tests/firestore.rules.test.js` | 18 | Phase 1 Rules emulator draft |
| `tests/firestore.phase2.proposal.test.js` | 16 | Isolated Phase 2 public/private Rules proposal |
| `tests/migration-dry-run.test.js` | 7 | Local migration mapper |
| `tests/inventory-fixture.test.js` | 21 | Sanitized synthetic inventory/privacy |
| `tests/migration-gate-validate.test.js` | 8 | Local migration evidence gate validator |
| `tests/public-listing-projection.test.js` | 6 | Synthetic public field projection allowlist |
| **Current total** | **76** | **Existing authored test cases** |

This is a code-based count of test cases, not proof every test currently passes. Test cases can contain multiple assertions and scenario loops; the number of assertions/scenarios is higher. CI workflows may execute suites multiple times, so run count is not test count.

## Consolidated CI entry point added
- Added npm command: `npm run test:security-ci`
- Added GitHub Actions workflow: `.github/workflows/consolidated-security-ci.yml`
- It sequentially runs both Rules emulator suites plus four local synthetic suites.
- No production project is referenced; emulator tests use isolated test project IDs declared in test code.

## Gaps — 76 is not the final security coverage target
Not yet covered end-to-end:
1. Trusted server/Admin approval and publish authorization (reject client status/verified tampering).
2. Actual property/rental submission + public read + private dashboard integration after split.
3. Full collection/subcollection Rules coverage against verified schema variants.
4. Firebase Auth email verification/reset, active/pending/disabled/role enforcement and account recovery workflows.
5. Admin provisioning and self-promotion denial across complete app paths.
6. Storage upload/download, private document access, file type/size/path and abuse controls.
7. Enquiry/contact reveal consent, privacy and rate limiting.
8. Migration against complete sanitized inventory, unknown branches, idempotency, reconciliation and rollback.
9. Browser/mobile workflow regression, accessibility and failure handling.
10. Dependency/build scanning and production configuration verification.

A future scenario matrix should define roles × actions × resource states × expected allow/deny; derive the required test count after the owner-approved schema and workflow inventory. No guessed total is presented.

## Gate
**Production remains NO-GO / NOT READY.** The consolidated CI suite is a repeatable branch test runner; it is not a production audit or deployment authorization. Phase 57 helper changes must be verified by this suite before they can be described as passing.
