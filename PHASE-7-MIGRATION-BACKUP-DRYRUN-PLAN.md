# Phase 7 — Data Backup, Migration Dry-Run, and Rollback Plan

**Status: planning document only. No production data was exported, modified, or migrated. No Firebase Rules or hosting configuration was changed.**  
**Target branch:** `security/agent-firebase-auth-migration`

## Objective

Prepare a controlled path to split public listing projections from private seller/contact/document records while preserving existing property and rental workflows. Passing Emulator tests validates only the tested draft behavior; it does not establish that the live database schema or UI is migration-ready.

## Stop conditions (do not proceed until resolved)

- Confirm Firebase project ID and that the operator has authorized production access.
- Confirm the exact current collection names, document counts, fields, and client query/write paths.
- Confirm who can access the backup and where it is stored; do not commit exports, credentials, private documents, or customer data to GitHub.
- Confirm a tested restore path and adequate backup retention.
- Approve the final public-field allowlist, including whether village, landmark, exact plot/khata, images, and price are public.
- Identify private media/document URLs and decide whether they need access restrictions or replacement.
- Confirm a migration owner and a maintenance/rollback window.

## Backup checklist (manual/authorized production operation)

1. Use Firebase Console or an authorized Admin SDK export procedure against the verified project.
2. Export relevant Firestore collections and document IDs, including properties, rentals, users/owners/agents, admins, enquiries, reviews, and any related private/document metadata.
3. Preserve storage/media metadata separately; Firestore export alone does not back up uploaded files.
4. Record export timestamp, project ID, collection/document counts, operator, and storage location in a private operational log (not in this repository).
5. Restrict backup access and encrypt it according to the operator's policy.
6. Verify restore by importing into a separate test/staging project and checking counts, sample records, references, and media availability.
7. Do not begin migration unless restore verification passes.

## Dry-run migration design

The future script must be a separate reviewed tool and must:

- Default to dry-run; require an explicit flag for writes.
- Require the exact project ID and reject unexpected projects.
- Read current property/rental documents without deleting or overwriting source records.
- Build public projection documents using an explicit allowlist; never copy seller phone, identity documents, private contact, owner/agent/admin IDs, consent records, or internal review notes into public projections.
- Build restricted private documents from reviewed fields only.
- Report source counts, proposed public/private counts, missing required fields, invalid types/ranges, unknown fields, duplicate IDs, URL/media risks, and records needing manual review.
- Be idempotent: rerunning must not create duplicate or inconsistent documents.
- Write to a staging collection/project first; never change production on the first run.
- Use bounded batches, retry handling, and a durable progress log without logging sensitive field values.
- Preserve source documents and produce a reconciliation report; no automatic source deletion.

## Validation and reconciliation

- Compare source and target counts by collection/status.
- Check every migrated listing has a matching private record where expected.
- Verify public documents contain only approved keys and no private URLs or contact identifiers.
- Verify private record ownership/agent assignment is based on trusted existing data, not client-provided values.
- Test anonymous approved listing queries and denied private reads.
- Test owner access to own pending/approved records, cross-owner denial, assigned-agent access, inactive account denial, and active-admin moderation.
- Run application end-to-end tests against staging, including listing create/edit, approval/rejection, rentals, enquiries, reviews, dashboards, and media display.
- Obtain owner sign-off on the reconciliation report before production migration.

## Rollback

- Keep original production collections intact during initial rollout.
- Prefer versioned/new collections and a controlled read switch over destructive in-place edits.
- If validation or UI workflows fail, disable the new read/write path and revert the client/configuration to the previous version.
- Restore from backup only after confirming the failure cannot be resolved by reverting the app or migration writes.
- Record rollback decision, counts, and actions; do not delete source records until a separately approved retention step.

## Approval gates

1. Schema and public visibility decisions approved.
2. Backup/export and restore verification complete.
3. Dry-run script reviewed and tested on staging.
4. Reconciliation and application regression tests pass.
5. Owner explicitly approves production migration and rollout window.
6. Production Rules and deployment changes are handled as separate, explicitly approved actions.

## Current verified status

- Phase 1 Emulator Rules suite: 18 tests passed in GitHub Actions.
- Isolated Phase 2 proposal suite: 15 tests passed in GitHub Actions.
- Phase 2 Rules remain an isolated proposal, not wired to `firebase.json`.
- No production backup, export, migration, Rules publication, or website deployment has been performed by this workflow.
