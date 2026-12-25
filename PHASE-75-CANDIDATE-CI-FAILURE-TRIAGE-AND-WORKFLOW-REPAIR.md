# Phase 75 — Candidate CI Failure Triage and Workflow Repair

Date: 2026-12-25
Candidate branch: security/dependency-candidate-phase74
Initial run: 51723172959 (run #1)
Initial workflow commit: b5262abdf9deecc1e91f6c002a6db63c2618f7d8
Repair commit: 3c687408a9b566533e4da4ca986a8931c44d4b5a

## Observed failure
The initial candidate workflow failed at `npm audit fix --ignore-scripts` with exit code 1 because npm could not resolve all remaining findings without force/major upgrades. Log summary after the attempted non-force remediation: 28 vulnerabilities (1 low, 15 moderate, 11 high, 1 critical). npm audit indicated `npm audit fix --force` would move firebase-tools to 16.0.1, a breaking change; this was not used.

The failure occurred before manifest verification, candidate audit capture, regression suites, or artifact upload.

## Repair
Updated the workflow to treat a nonzero `npm audit fix` as recorded evidence rather than immediately terminating:
- captures command output and exit code,
- verifies package.json unchanged,
- captures the resulting audit JSON,
- runs the full security regression test script,
- uploads lockfile, audit, and fix output.

This keeps major/force upgrades out of scope and allows the candidate tree to be evaluated through the existing tests. It does not assert that remaining vulnerabilities are acceptable.

## Safety
Only isolated branch CI workflow changed. No package versions were committed, no production Firebase settings/data or production website touched. Await repaired CI result. Production remains NO-GO / NOT READY.
