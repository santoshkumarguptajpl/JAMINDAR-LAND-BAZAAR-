# Phase 57 — Projection Helper Trust-Boundary Correction and Source Audit

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Scope: Repository-only code/test/report changes. No production Firebase, live data, Storage/Auth configuration, or deployment changes.

## Critical correction
The Phase 54 public projection helper previously copied client/source-provided `status`, `approvalStatus`, `verificationStatus`, and `verified` fields and treated `status === approved` plus `approvalStatus === approved` as an approval gate. That is not proof of trusted Admin approval: an untrusted client can submit those values. It must not be used as an authorization boundary.

## Changes in this phase
- Removed approval/verification flags from public property and rental field allowlists.
- Renamed approval-shaped validation to public-shape validation: identifiers and title only.
- Updated synthetic regression coverage to assert that client-supplied approved/verified flags are never copied into public output.
- Explicitly documented that publication authorization must be performed separately by a trusted server/Admin-controlled workflow.

## Current known blockers
- `index.html` property/rental intake mixes public attributes with private contact, parcel, owner/agent/admin IDs, consent audit, exact address, and document references in Firestore records.
- Public approved-listing reads return whole documents; Firestore Rules cannot redact individual fields.
- `agent.html` retains a browser-local phone/password account system and stores account/profile data in localStorage. It is legacy/insecure, not a Firebase Auth replacement.
- `agent-auth-v2.html` is a preview/migration draft; production route replacement is not approved.
- Cloudinary unsigned upload preset restrictions and abuse protections remain provider-side unverified.
- Projection helper is not integrated into marketplace reads/writes. This safer helper contract is not a live-site privacy fix.

## CI suites needed
A defensible total test count requires full source/schema inventory and approved scenario matrices. Organize CI by suites, not a guessed total:
1. Public projection allowlist and sensitive-field leak regression.
2. Trusted approval/publication authorization and status-tampering rejection.
3. Firestore Rules collection coverage and anonymous/customer/owner/agent/admin access matrix.
4. Property + rental intake, review, publish, edit, unpublish and read-path integration.
5. Auth signup, email verification, reset, pending/active/inactive/role enforcement and self-escalation denial.
6. Storage upload/download ownership, MIME/size/path rules and private document access.
7. Legacy migration mapping, unknown-field rejection, idempotence, dry-run reconciliation and rollback.
8. UI/API workflow regression using synthetic privacy fixtures.
9. Build/dependency/security scanning and CI workflow integrity.

Scenario count should be derived from approved matrix dimensions and actual coverage. Passing branch CI does not establish production readiness.

## Gate
**Production remains NO-GO / NOT READY.** Trusted server/Admin publication, full Rules merge, schema review, migration rehearsal, Storage review, integration tests, and explicit production authorization remain required.
