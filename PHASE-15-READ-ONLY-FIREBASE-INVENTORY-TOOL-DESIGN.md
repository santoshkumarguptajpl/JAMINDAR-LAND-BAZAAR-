# Phase 15 — Read-Only Firebase Inventory Tool Design

**Status:** Design and local safety scaffolding only. No Firebase connection or production inventory was run.  
**Branch:** `security/agent-firebase-auth-migration`

## Purpose
Define a future tool to summarize Firestore collection coverage, schema shape, and Auth/Storage linkage while minimizing exposure of personal or confidential data. This document is not permission to connect to production.

## Safety constraints
- Start with local synthetic fixtures and unit tests.
- Default to read-only; never include create, update, delete, import, export-of-record-values, or migration functions.
- No service-account keys, tokens, private keys, or credential files in source control, command output, reports, or CI logs.
- Require explicit environment/project allowlisting and human confirmation before any remote connection.
- Use least-privilege credentials; a dedicated read-only identity is preferred. Verify permissions independently.
- Report collection paths, counts where permitted, field names/types, variant counts, and linkage totals only; avoid actual field values.
- Never print customer/seller phone, email, names, exact addresses, land identifiers, document URLs, auth tokens, or free-text messages.
- Rate-limit reads, respect quotas, record failures without logging sensitive payloads, and stop if unexpected permissions or data access occurs.
- Keep sanitized inventory output out of public repo history unless reviewed and approved.

## Proposed phases
### A. Local fixture mode (first implementation)
- Input: synthetic JSON representing collection path, records, and field structures.
- Validate fixture shape and recursively summarize field names/types.
- Count missing/null/variant values without outputting record contents.
- Flag unknown collection families and nested structures for review.
- Produce deterministic sanitized JSON summary plus human-readable Markdown.
- Add tests proving that sensitive fixture values never appear in reports.

### B. Remote read-only mode (future, separately approved)
- Use official Firebase Admin/Firestore APIs with explicit project ID and read-only credentials.
- Enumerate root collection paths and known subcollections; note that Firestore does not provide a simple complete recursive subcollection inventory for arbitrary documents, so document-level discovery strategy must be explicit and bounded.
- Count documents and sample schema shapes only with approved, minimal reads; never dump full documents.
- Inventory Firebase Authentication account counts and status summaries separately, using approved APIs and data minimization.
- Inventory Storage object counts, prefixes, metadata types, and linkage summaries without exposing object contents or signed/private URLs.
- Record pagination, truncation, inaccessible paths, timeouts, and partial coverage clearly.
- Mark the run COMPLETE only when collection, subcollection, Auth, and Storage coverage criteria are met; otherwise label PARTIAL.

## Output contract
Allowed summary fields:
- environment alias and project identifier (approved non-secret identifier)
- inventory timestamp
- discovered collection/subcollection path
- document/object/account count or explicit unavailable marker
- field name and inferred type
- schema variant count
- linkage count / orphan count, if safely calculated
- access status, scan limit, and completeness status
- sanitized error category and remediation note

Forbidden output:
- raw documents or field values
- personal data or user-generated free text
- credentials, tokens, private keys, signed URLs
- unreviewed production exports or record-level data

## Acceptance tests before any remote use
1. Fixture reports contain no secret/sensitive fixture values.
2. Nested maps and arrays are summarized without copying values.
3. Large fixtures and pagination are bounded and deterministic.
4. Errors and permission denials do not expose payloads or credentials.
5. The tool has no write API calls or mutation code.
6. Project/environment allowlist and read-only access are enforced and documented.
7. Coverage limitations and partial scans are always surfaced.
8. Independent security review and explicit owner approval are recorded.

## Go / No-Go
**NO-GO for remote production inventory until** the local fixture implementation, security tests, read-only identity, environment confirmation, data-minimization review, and owner approval are complete. This phase only documents a safe design. No production Firebase, live website, or Firestore Rules were changed.
