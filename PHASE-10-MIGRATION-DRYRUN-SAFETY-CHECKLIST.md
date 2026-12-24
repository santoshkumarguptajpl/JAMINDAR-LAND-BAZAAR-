# Phase 10 — Migration Dry-Run Safety Checklist

**Scope:** Local fixture-based review only. This checklist does not authorize production export, migration, Firestore Rules publication, or deployment.

## Preconditions
- [ ] Confirm the exact source and target schema versions and record the reviewed commit SHA.
- [ ] Confirm migration mapping uses explicit field allowlists for public projections.
- [ ] Confirm owner, agent, admin, and private document fields are excluded from public output.
- [ ] Confirm IDs are deterministic and collision behavior is documented.
- [ ] Confirm invalid records are rejected or quarantined with safe reason codes.
- [ ] Confirm dry-run output contains counts and non-sensitive diagnostics only; never full source records or secrets.

## Fixture-only validation
- [ ] Run `npm run test:migration-dry-run` against repository fixtures.
- [ ] Run the Firestore Rules Emulator suites through CI.
- [ ] Include fixtures for missing IDs/titles, unexpected fields, private URLs, phone/email, and malformed records.
- [ ] Review generated public/private projection samples manually.
- [ ] Verify repeated dry-runs produce stable output and counts.

## Before any production operation (separate approval required)
- [ ] Obtain explicit owner approval for the exact export/migration scope and timing.
- [ ] Use least-privilege credentials in a controlled environment; never place credentials in repo or logs.
- [ ] Verify backup integrity and a tested restore path before writing.
- [ ] Prepare reconciliation totals, rollback procedure, and a maintenance/incident contact.
- [ ] Execute a small, separately approved canary and verify UI, access controls, and data integrity.
- [ ] Stop on unexpected counts, permission errors, privacy leaks, or failed checks.

## Go / No-Go
**NO-GO** until the full schema, collection coverage, production compatibility, backup/restore, and rollback are independently reviewed. Passing fixture tests is not evidence that production migration is safe.

## Current boundary
This checklist and existing mapper are local/fixture-only. No live Firebase reads or writes, production export, Rules publish, or production deploy are performed.
