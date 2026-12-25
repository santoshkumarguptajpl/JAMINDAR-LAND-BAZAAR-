# Phase 49 — Branch Code Coverage and Security Gap Review

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Review type: Static branch-file review only. No live Firebase access, no production data, no deployment.

## Reviewed artifacts
- `firestore.rules`
- `firebase.json`
- `package.json`
- `scripts/migration-gate-validate.js`
- `tests/migration-gate-validate.test.js`
- `tests/firestore.rules.test.js`
- `tests/firestore.phase2.proposal.test.js`
- `scripts/migration-dry-run.js`
- `scripts/inventory-fixture.js`
- `.github/workflows/migration-gate-validator.yml`

## Confirmed current branch behavior
- Firestore Rules include default-deny fallback and draft rules for admins, users, owners, agents, properties, rentals, reviews, and enquiries.
- Public listing reads are limited to approved status; admin moderation is based on trusted `admins/{uid}.active == true` documents.
- Public enquiry creation has strict field/size checks and consent/timestamp conditions; enquiry reads/updates/deletes are Admin-only.
- Owner and agent self-registration drafts require inactive/pending role-specific profiles; later profile approval/updates are Admin-only.
- Property/rental create draft requires authenticated, active owner or approved agent, exact allowlisted shape, pending review flags and accepted declarations; update/delete are Admin-only.
- Local migration mapper and inventory tools declare no Firebase connection or writes; they operate on local fixtures and produce metadata/public projection only.
- Gate validator returns `NO-GO` for missing evidence and at most `GO-CANDIDATE`; it cannot independently authenticate evidence or authorize a production rollout.

## Important gaps / risks — not resolved by this review
1. **Production Rules not verified:** branch comments explicitly describe review drafts; production console state and deployed rules version are unknown.
2. **Schema/workflow mismatch risk:** strict exact-key and role/status requirements may reject actual owner/agent/property/rental forms or existing records. Every live UI payload and existing schema variant still needs sanitized, owner-reviewed coverage.
3. **Auth verification coupling:** Rules check profile flags/role/active state but do not themselves verify Firebase Auth email-verification claims. UI/server auth flow must independently enforce email verification and be tested end-to-end.
4. **Potential sensitive public listing fields:** property/rental create allowlists include seller/contact identity fields, phone, address, khata/plot, documents, and images. Approved listing reads are document-level; if such fields are stored in the same public document, approval can expose them to anonymous readers. Separate private/public projections and actual field classification are required before live use.
5. **Storage Rules not reviewed:** no Storage Rules file was confirmed in the requested branch-file review. Storage bucket paths, upload controls, and public/private file access remain unknown.
6. **Workflow coverage is partial:** CI tests cover selected Rules, isolated proposal, local mapper, fixture privacy and validator tests. They do not prove every collection, route, storage path, user journey, deployed policy or production backup/restore.
7. **Migration inventory is not live:** fixture tools cannot establish real collection counts, document variants, unknown branches, or actual mapping completeness.
8. **Owner approval evidence remains a human process:** validator input status alone cannot establish that approval is genuine, scoped, or current.

## Required safe follow-up
- Create an owner-reviewed route-to-collection/schema map using field names and types only; no raw records or personal values.
- Check actual UI payloads against Rules drafts using synthetic tests for every role and create/update/read/query path.
- Separate public listing fields from private contact, exact address, land document and identity data; add tests asserting private fields cannot be exposed through public reads.
- Confirm Storage Rules and storage paths from source/config review; document unknowns if absent.
- Run emulator suites and record test coverage gaps, not just overall pass/fail.
- Perform backup/restore and rollback rehearsals only in a nonproduction environment, with explicit authorization for any later production activity.

## Decision
**Production NO-GO / NOT READY.** This report is a static review of security-branch files, not a live audit or readiness certification. Do not publish Rules, deploy, migrate, export production data, or write to live systems based on this report.
