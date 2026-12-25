# Phase 71 — Isolated Dependency Remediation and Dry-Run Proposal

Date: 2026-12-25
Branch: `security/dependency-remediation-phase71`
Base: `security/agent-firebase-auth-migration`

## Scope
Created a separate branch for dependency risk investigation. The current `package.json` is unchanged. A tracked `package-lock.json` was not found on the base security branch, so the successful Phase 69 lockfile is an ephemeral CI artifact and not yet an approved dependency baseline.

## New workflow
Added `.github/workflows/dependency-remediation-dry-run.yml`. It:
1. Installs the existing manifest's dependency snapshot.
2. Captures `npm audit fix --dry-run --json` as a proposed remediation, without applying upgrades.
3. Checks that `package.json` and `package-lock.json` have no diff after the proposal step.
4. Uploads proposal JSON for review.

## Guardrails
- No `npm audit fix`, `--force`, dependency edit, or lockfile commit is performed.
- This branch is separate from the ongoing security-test branch.
- Workflow output is only a proposed package-tree change; it must be reviewed for Firebase CLI/SDK and emulator API compatibility before adoption.
- No production Firebase Rules/Auth/Storage, live data, or website deployment is changed.

## Priority
Review whether the critical `tar` vulnerability can be resolved through a compatible transitive dependency update, then handle high-severity groups individually. Any actual dependency change must be followed by the full emulator, projection, migration-gate, consolidated CI, and fresh audit.

Production remains **NO-GO / NOT READY**.
