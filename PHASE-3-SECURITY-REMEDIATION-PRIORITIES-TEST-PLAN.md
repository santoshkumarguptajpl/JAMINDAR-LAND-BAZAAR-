# Phase 3 — Security Remediation Priorities and Test Plan

**Status: audit/test-plan document only. No Rules or client code changed; no tests executed.**  
Branch: `security/agent-firebase-auth-migration`

## Findings from current draft Rules and existing test file

1. **Public listing documents currently contain private fields.** `properties/{id}` allows anonymous reads when `status == 'approved'`, while the current create schema includes seller phone/name, user IDs, documents and consent metadata. Rules do not redact fields from an approved document. This is the top-priority privacy issue; the public/private schema split proposal in Phase 2 addresses the design direction.
2. **Approved-agent/owner create flow is not yet fully workflow-tested.** Tests cover property creation for active owners and approved agents, but rental creation has no parallel coverage.
3. **Owner/Agent pending dashboard reads are likely blocked.** The current listing read rule allows approved listings or admins only. Owner/agent self-read of their own pending property/rental documents is not explicitly authorized or tested.
4. **Admin moderation tests cover a status update, but not constrained state transitions.** Admin-only access is checked, yet the tests do not verify that moderation preserves immutable identity fields or sets a valid approval/verification combination.
5. **Enquiry schema test currently exercises a successful exact payload and malformed cases.** It should also test missing/invalid optional field types and timestamp constraints. Note: `validEnquiry()` currently requires optional-ish text fields to be strings; client compatibility needs confirmation.
6. **Property create validation has gaps to review.** Some required text fields and enum values are only key-checked, not type/length/range-checked. `documents` is checked as a list but not bounded or validated item-by-item. Image/document URL policy is not enforced.
7. **Rental validation has similar gaps.** Several location, area, availability, description, image, and role fields need type/range checks. The test suite currently does not cover rental create, invalid owner/agent status, or contact data access.
8. **Rules test fixtures include minimal approved property documents.** This is useful for authorization tests, but does not simulate the full production payload or verify privacy-safe field structure.

## Recommended priority order

### P0 — prevent private data exposure
- Split public listing data from private seller/contact/document data.
- Test that unauthenticated clients cannot read private documents.
- Confirm no public media URL points to identity papers or private attachments.
- Decide explicitly whether khata/plot/exact address is public or restricted.

### P1 — prove role and ownership boundaries
- Owner can read own pending listing/private data; cannot read another owner's.
- Agent can read only assigned records; cannot self-assign owner/admin IDs.
- Inactive or pending users cannot create, edit, approve, or access privileged data.
- Admin access depends on trusted active admin record, not client-supplied role fields.

### P2 — strict input and workflow validation
- Validate types, lengths, enums, numeric ranges, list sizes, URL/media policy, and server timestamps.
- Prevent client changes to immutable owner/agent IDs, approval status, verification status, and trusted audit fields.
- Test create, edit, approve, reject, resubmit, and delete workflows for both property and rental records.

### P3 — regression and rollout
- Run Firebase Emulator Rules tests in a controlled local/CI environment.
- Test real UI query patterns, not just individual document reads.
- Capture test output and compare migrated record counts in dry-run mode.
- Deploy only after review, backup verification, and explicit owner approval.

## Proposed next coding slice

The safest next implementation is a **branch-only schema + Rules test fixture for public/private separation**, without touching production records. Before changing existing client writes, confirm the chosen collection names and exact public-field allowlist. Then add tests for anonymous public reads, private collection denial, owner-scoped access, and cross-owner denial.

## Verification status

- Static inspection of the branch Rules and current `tests/firestore.rules.test.js`: completed for this report.
- Firebase Emulator execution: **not run**.
- Production website / Firebase Rules / production data: **unchanged**.
