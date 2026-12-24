# Phase 29 — CI Failure Triage and Redaction Collision Test Alignment

Date: 2026-12-24  
Branch: `security/agent-firebase-auth-migration`

## Finding

Run #56 (51626258479) completed with failure. Phase 1 Rules, isolated Phase 2 proposal, and Phase 9 mapper tests passed. Phase 16 inventory suite reported 17 passing and one failing test.

The failing test name in the runner output was the older expectation: `rejects collisions between unsafe and valid normalized field paths`. The test file on the current branch has since been revised to assert that redaction of unsafe/sensitive keys is allowed while visible nested schema is retained. The failure is therefore consistent with a stale workflow checkout or a run that started before the test update landed; it is not evidence that the revised test passed.

## Code/test updates

- Inventory script now permits multiple keys intentionally mapped to the same redaction marker.
- It retains rejection for distinct raw keys that collide on a normalized visible output path.
- Tests now check redaction aggregation and non-disclosure of source key/value strings.

## Verification status

- Run #56: FAILED; do not mark green.
- New commit after run #56 contains the updated test and a code comment clarification.
- No workflow run has yet been returned for the latest commit by the GitHub Actions run lookup.
- Re-run or fresh CI evidence is required before claiming the current branch is green.

## Scope / safety

This is local fixture-only schema/privacy tooling. It does not connect to Firebase, read live data, change Firestore Rules, perform migration writes, or deploy the website. Production remains NO-GO pending complete live schema/collection coverage, reviewed auth and Rules, backup/restore/rollback rehearsal, and explicit owner authorization.
