# Phase 69 — Lockfile Reproducibility Snapshot Workflow

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`

## Change
Added `.github/workflows/dependency-lockfile-snapshot.yml`. On branch push, pull request, or manual dispatch, it:
1. Creates a temporary package lock from the current manifest's semver ranges without changing `package.json`.
2. Runs `npm ci --ignore-scripts` to verify the generated lockfile can reproduce the resolved dependency installation.
3. Captures `npm audit --json` against that resolved dependency tree.
4. Uploads the lockfile and audit JSON as a 14-day review artifact.

## Scope and limitations
- No dependency versions were edited and no lockfile was committed to the project.
- The artifact is a generated resolution snapshot, not a reviewed or owner-approved dependency baseline.
- This does not automatically remediate vulnerabilities; it makes the resolved tree available for controlled review.
- Workflow success only confirms install reproducibility for that generated snapshot. It does not establish that dependencies are vulnerability-free or production-ready.
- No production Firebase Rules/Auth/Storage, live data, or website deployment was touched.

## Next review
Download the artifact, inspect the exact resolved versions and audit paths, then decide whether to commit an owner-reviewed lockfile or create a dedicated dependency-upgrade branch. Run the full security/emulator suite after any manifest or lockfile change.

Production remains **NO-GO / NOT READY**.
