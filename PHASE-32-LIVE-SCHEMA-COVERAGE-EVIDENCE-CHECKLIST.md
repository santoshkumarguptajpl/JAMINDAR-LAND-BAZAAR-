# Phase 32 — Live Schema Coverage Evidence Checklist (Pre-Inventory)

Date: 2026-12-24  
Branch: `security/agent-firebase-auth-migration`  
Status: Planning artifact only — no remote Firebase access.

## Objective

Create an evidence checklist that prevents a source-code-only collection list or a fixture report from being mistaken for complete live schema coverage. This phase does not scan Firebase, change Rules, migrate data, or deploy the website.

## Coverage ledger (must be completed from an owner-approved read-only inventory)

For every discovered data family, reviewers must track:

| Evidence field | Required review |
|---|---|
| Environment/project scope | Exact project/environment and approval record; exclude credentials |
| Enumeration status | Complete, partial, denied, skipped, truncated, or timed out |
| Root collection/subcollection | Sanitized label in controlled report; exact paths restricted |
| Document count | Aggregate only where privacy-safe; note counting method/limits |
| Schema variants | Field name, observed type, null/missing distribution; no values |
| Nested structures | Maps, arrays, subcollections, depth and item-count limits |
| Sensitive data | Candidate fields classified and redaction reviewed; heuristic gaps listed |
| Auth linkage | Aggregate profile linkage states without UIDs or emails in report |
| Storage linkage | Bucket/object inventory status; no URLs or object names exposed |
| Relationships | Owner/agent/listing/enquiry references and orphan/broken-link counts |
| Confidence / gaps | Evidence source, date, reviewer, unresolved uncertainty |

## Completeness acceptance rules

- All approved root collections must be enumerated and each collection's subcollection coverage documented.
- Permission-denied, skipped, truncated, or timed-out scopes are blockers; never count them as empty.
- Collection list must be reconciled with repository references, deployed app code, Firebase Console metadata, and owner knowledge; differences are investigated rather than silently discarded.
- Auth, Firestore, and Storage are separate coverage domains and must each have explicit status.
- Schema summaries include type variants and nested paths, but exclude record values, document IDs, contact details, addresses, precise location, URLs, and secrets.
- Every output and error path receives a privacy review before it is shared or retained.
- Inventory tool version/commit, scope, timestamps, and report integrity information are recorded in controlled storage.
- Independent reviewer signs off on completeness limitations before migration mapping begins.

## Evidence status today

| Domain | Status |
|---|---|
| Repository/source references | Partial; documented in Phase 14 |
| Synthetic fixture schema | Tested; not live coverage evidence |
| Live Firestore collection enumeration | Not performed / not authorized |
| Live subcollection enumeration | Not performed / not authorized |
| Firebase Auth account linkage | Not inventoried |
| Firebase Storage objects and rules | Not inventoried |
| Production Rules/auth configuration | Requires separate review |
| Backup and restore / rollback rehearsal | Not demonstrated |

## Gate decision

**NO-GO for live inventory execution until explicit owner approval and read-only access controls are confirmed. NO-GO for production migration or deployment regardless of inventory approval.**

A read-only inventory approval, if later granted, is not approval to publish Rules, change authentication, write/delete production records, or deploy the website. Those actions need their own scope, plan, backup/rollback, and explicit authorization.
