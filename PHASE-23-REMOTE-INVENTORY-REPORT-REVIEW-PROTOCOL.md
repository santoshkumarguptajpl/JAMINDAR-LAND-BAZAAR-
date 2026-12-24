# Phase 23 — Remote Inventory Report Review & Acceptance Protocol

**Status:** Documentation / review protocol only. Remote inventory remains unauthorized.  
**Branch:** `security/agent-firebase-auth-migration`  
**Decision:** NO-GO for production migration, live Rules publishing, or production deployment.

## Purpose
Define how an owner-approved, read-only Firebase inventory report would be reviewed before it can inform a migration plan. This protocol does not run a remote inventory and does not assume the source schema is complete.

## Required report envelope (metadata only)
A reviewer may receive:
- Confirmed Firebase project identifier and approval reference, stored in an access-controlled record (not a public repository).
- Timestamp, tool/version or commit identifier, inventory scope, and whether enumeration completed.
- Aggregate collection/document counts, subject to privacy review; omit exact counts if they could expose sensitive business activity.
- Sanitized collection-family labels and schema-field summaries from the approved inventory tool.
- Per-collection status: enumerated, denied, skipped, truncated, timed out, or unexpected.
- Coverage limitations, warnings, and a report integrity hash.
- Reviewer decision, unresolved issues, and sign-off date.

Do not include document IDs, raw collection paths, document values, names, emails, phone numbers, property addresses, precise coordinates, download URLs, credentials, tokens, or raw error payloads.

## Review sequence
1. Match project/scope to the written owner approval; reject mismatches.
2. Confirm the inventory used a dedicated read-only identity and no privileged write/admin credential.
3. Verify all in-scope collections were enumerated, with no silent skips, truncation, permission failures, or unexplained timeouts.
4. Compare discovered collection families against source-code references and the existing partial audit; record differences rather than assuming either list is complete.
5. Review schema variants, missing/null/type distributions, nested arrays/maps, and sensitive-field redaction limitations.
6. Check that logs, exceptions, temporary files, and report artifacts contain no raw identifiers or values.
7. Require independent technical/security review and owner acceptance of the coverage limitations.
8. Only after acceptance, draft a migration-specific mapping and validation plan. This is not permission to execute migration.

## Acceptance criteria
- Scope is explicit and matches approval.
- Collection enumeration is complete or every gap is documented and accepted as a blocker.
- Output is metadata-only and privacy-reviewed.
- No high-severity access-control or schema uncertainty remains unexplained.
- Source and target mappings are field-level, with handling for unknown fields, nulls, malformed records, duplicate IDs, and related documents.
- Backup, restore rehearsal, rollback plan, reconciliation strategy, and owner approval are documented separately.
- The review record clearly distinguishes verified facts from assumptions.

## Mandatory stop / reject conditions
- Any unexpected collection, raw data disclosure, credential exposure, or evidence of write-capable access.
- Report is incomplete, truncated, or missing collection-level status.
- Counts or schema summaries cannot be tied to the approved scope.
- Unknown fields or document relationships could be lost by the proposed migration.
- Backup/restore and rollback are untested.
- Approval is ambiguous or covers only inventory but is being treated as migration/deployment approval.

## Separation of approvals
Read-only inventory approval does **not** authorize:
- Firestore Rules publishing or auth changes in production.
- Data migration, deletion, backfill, or schema writes.
- Vercel production deployment or DNS/domain changes.
- Customer-facing notices or operational changes.

Each requires a separate explicit approval and a reviewed execution plan.

## Current state
This document is a gate checklist only. No Firebase connection, remote scan, production data access, live Rules change, database write, or website deployment was performed. Existing fixture tests and reports are not proof of complete live collection/schema coverage.
