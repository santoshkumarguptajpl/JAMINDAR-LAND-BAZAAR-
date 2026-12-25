# Phase 78 — Firebase CLI v16 Isolated Compatibility Candidate

Date: 2026-12-25
Branch: security/firebase-tools-v16-phase78
Base: security/dependency-candidate-phase74

## Scope
Run a disposable CI candidate that installs `firebase-tools@16.0.1` without editing the tracked package.json. Node 22 is used. The candidate captures npm audit JSON and runs the existing security regression suite. No broad force upgrade, no production deploy, no live Firebase operations.

## Workflow
- Workflow file: `.github/workflows/firebase-tools-v16-phase78.yml`
- Workflow commit: `dc5be0e8a4cd3b15c72205336249c0b03adc0b2f`
- Run trigger: push to this isolated branch matching workflow/report paths, or manual dispatch.
- Candidate install uses `npm install --no-save --ignore-scripts firebase-tools@16.0.1` in the ephemeral GitHub Actions runner.
- A manifest snapshot is compared after installation.
- Audit output and temporary lockfile are uploaded as a short-retention artifact.

## Acceptance criteria
1. Workflow completes and confirms package.json unchanged.
2. Existing security test suite passes.
3. Firebase CLI commands/emulator integration are separately checked before recommending a tracked dependency update.
4. Audit results are reviewed for remaining critical/high findings and compatibility impacts.

## Limitations
This workflow does not run a production Firebase deploy, live Auth/Firestore/Storage operations, or a full application end-to-end browser check. Passing the security test script alone is not CLI integration certification. No dependency version is committed or merged.

Production remains NO-GO / NOT READY pending complete security, integration, migration, restore/rollback, and owner signoff evidence.
