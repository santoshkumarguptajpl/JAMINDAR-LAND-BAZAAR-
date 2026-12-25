# Phase 80 — Targeted `tar` Dependency Chain Analysis

Date: 2026-12-25
Branch: security/tar-dependency-analysis-phase80
Base: security/firebase-tools-v16-phase78

## Objective
Capture actual installed dependency paths to `tar` and npm audit metadata in a disposable CI runner. This is a read-only analysis workflow: it does not force-upgrade, alter tracked package.json, run a deploy, or access production Firebase.

## Workflow
- `.github/workflows/tar-dependency-analysis-phase80.yml`
- Commit: `d8b3d31da6bde073803124285969ddb8d84fe799`
- Node 22; install declared packages with scripts disabled.
- Captures `npm explain tar`, npm audit JSON, a concise summary of tar-related findings, and temporary lockfile as 14-day artifact.

## Interpretation
Use evidence to identify whether affected tar instances are rooted in Firebase CLI/node-gyp or other toolchains, and determine the minimum safe upgrade boundary. Do not add npm overrides or force major updates without consumer compatibility tests.

## Safety
No tracked dependency versions changed. No production website deployment, Firebase Auth/Firestore/Storage/Rules change, or live data operation. Production remains NO-GO / NOT READY.
