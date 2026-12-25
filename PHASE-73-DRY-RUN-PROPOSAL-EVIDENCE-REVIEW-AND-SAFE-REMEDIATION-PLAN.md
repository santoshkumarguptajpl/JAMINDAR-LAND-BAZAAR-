# Phase 73 — Dry-Run Proposal Evidence Review and Safe Remediation Plan

Date: 2026-12-25
Branch: security/dependency-remediation-phase71
Workflow run: 51716688008 (run #3)
Repair commit: 06c585c11db5c1382a1b337c3c3241ffdadba519
Result: SUCCESS
Artifact: dependency-remediation-dry-run-proposal (ID 17820449394)

## Verified workflow outcome
The repaired workflow completed successfully. It installed the existing package manifest, captured `npm audit fix --dry-run` as plain text, captured `npm audit --json` separately, verified the package manifest was unchanged, and uploaded both evidence files. No dependency remediation was applied and no lockfile/manifest was committed.

## Proposal findings
- Dry-run output proposes adding 2 packages, removing 4, and changing 9.
- It warns `universal-analytics@0.5.4` requires Node >=22 while the workflow is running Node 20.20.2. This is a compatibility warning to resolve before adopting the proposal.
- The current audit continues to show 33 vulnerabilities (reported previously: 1 low, 20 moderate, 11 high, 1 critical).
- Audit suggests Firebase SDK 13.5.1 to address Firestore / grpc-js issues; this is a major-version change from the declared Firebase ^11.0.0.
- Audit suggests firebase-tools 15.40.0 for several transitive findings; this is a major-version change from declared firebase-tools ^13.29.0.
- Rules unit testing has an audit fix proposal to 2.0.7, also a major change from declared @firebase/rules-unit-testing ^4.0.1 (npm audit's version/fix metadata should be checked carefully against current package compatibility before adopting).
- The dry-run does not establish that the proposed tree builds, that Firestore emulator tests pass, or that production Firebase behavior remains compatible.

## Safe next steps
1. Create a separate dependency candidate branch and change only explicitly reviewed package versions; do not run `npm audit fix --force` against the security branch.
2. Align CI Node version with package engine requirements (or select a compatible package version) before accepting the candidate.
3. Generate and commit a reproducible lockfile only on the candidate branch.
4. Run install, build, all existing consolidated tests, Firestore emulator tests, projection tests, and migration gate tests.
5. Compare audit results and inspect breaking changes, especially Firebase SDK and Firebase CLI migrations.
6. Keep the candidate unmerged and production NO-GO until the full application integration review and owner approval.

## Safety boundary
This is branch-only dependency evidence. No production Firebase Rules/Auth/Storage, live data, or production website was changed. CI success confirms this proposal workflow and its checks only; it is not a production security certification.
