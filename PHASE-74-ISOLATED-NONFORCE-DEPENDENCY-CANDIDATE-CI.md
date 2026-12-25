# Phase 74 — Isolated Non-Force Dependency Candidate CI

Date: 2026-12-25
Branch: security/dependency-candidate-phase74
Workflow commit: b5262abdf9deecc1e91f6c002a6db63c2618f7d8

## Candidate validation approach
The Phase 72 dry-run evidence showed a critical tar vulnerability in the current dependency tree and npm's non-force remediation path includes a set of transitive changes. It also proposed major direct dependency changes under `npm audit fix --force`, which are not accepted here.

This isolated candidate workflow:
- Runs on Node 22 to avoid the dry-run's Node 20 engine mismatch warning.
- Installs the existing manifest in the ephemeral CI runner.
- Runs `npm audit fix --ignore-scripts` without `--force`; major direct dependency upgrades are not authorized.
- Verifies package.json remains unchanged; any lockfile is generated only in the disposable runner.
- Captures the resulting audit JSON.
- Runs the full `npm run test:security-ci` regression suite.
- Uploads the candidate lockfile and audit evidence as a short-retention artifact.

## Scope and status
Workflow commit only; no package manifest or lockfile committed, no merge, no production deployment, no Firebase live configuration/data changes.
CI result must be inspected before any remediation is considered. A passing workflow would validate this candidate dependency tree against the current local test suite only—not production compatibility or security certification.
Production status remains NO-GO / NOT READY.
