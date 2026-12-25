# Phase 77 — Targeted Dependency Remediation Analysis

Date: 2026-12-25
Evidence source: Phase 74 candidate workflow run #2, run ID 51723391372, artifact ID 17824680144.
Branch: security/dependency-candidate-phase74

## Verified baseline
Candidate CI completed successfully and security regression tests passed. The captured npm audit still reports 28 vulnerabilities: 1 low, 15 moderate, 11 high, 1 critical. The non-force audit-fix command exits 1 and preserves its evidence. No force upgrade was performed.

## Findings from candidate audit JSON
- `firebase-tools` is a direct development/CLI dependency and is the parent chain for multiple findings, including `tar`, `glob`, `csv-parse`, `basic-ftp` / `get-uri`, proxy-agent packages, and `uuid`.
- npm proposes `firebase-tools@16.0.1` as the broad CLI-chain fix, but identifies this as a major-version change. Treat as a separate compatibility candidate, not an automatic fix.
- The Firebase web SDK `firebase` has a separate high-severity Firestore dependency finding; npm proposes `firebase@13.5.1`, also a major upgrade from the declared v11 range. This needs independent browser/app compatibility testing.
- `@firebase/rules-unit-testing` is separately flagged and npm's proposed `2.0.7` is a major downgrade relative to the repository's declared `^4.0.1` range. Do not accept this suggestion without checking API/runtime compatibility and package metadata.
- `mocha` has a fixable transitive `diff` finding; evaluate as an isolated low-risk dev-test dependency update.
- Some findings are rooted in CLI-only tooling and others in the app's Firebase runtime SDK. Do not conflate their upgrade paths.

## Safe remediation sequence
1. Build a disposable CI-only candidate with `firebase-tools@16.0.1` and Node 22; preserve the repository's tracked `package.json` and do not commit a generated lockfile yet.
2. Run all security tests and validate the Firebase Emulator CLI workflows, including rules loading, emulator startup/shutdown, and existing test scripts. Capture CLI behavior and audit report.
3. Separately test a compatible `@firebase/rules-unit-testing` version against current test imports and emulator cases.
4. Evaluate Firebase Web SDK major upgrade in its own candidate with browser-facing/auth/firestore regression checks; never combine it with CLI changes in the first experiment.
5. Review any npm overrides only after verifying dependency consumers and regression coverage; don't add blanket overrides to force transitive versions.
6. Commit a lockfile and dependency manifest only after candidate evidence, code review, and owner approval. No production deployment or live Firebase changes.

## Safety and status
No package versions were changed or committed by this analysis. No production site, Firebase Auth, Firestore data, Storage, or Rules were modified. Passing candidate CI is not a security certification. Production remains NO-GO / NOT READY.
