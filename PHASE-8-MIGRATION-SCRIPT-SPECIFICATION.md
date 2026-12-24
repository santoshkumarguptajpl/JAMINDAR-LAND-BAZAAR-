# Phase 8 — Migration Script Specification and Safe Dry-Run Scaffold

**Status: specification/scaffold only. No production data read, write, export, or migration was performed.**  
**Branch:** `security/agent-firebase-auth-migration`

## Scope

Prepare a reviewed migration tool design for splitting existing property and rental documents into public projections and private metadata. This phase must not connect to production by default and must not write Firestore data.

## Mandatory safety defaults

- Default mode is local fixture validation / dry-run only.
- No Firebase Admin credentials, service-account key, or production project access is required to run the scaffold.
- No writes, deletes, or updates are performed.
- The tool must fail closed if a write mode is ever added without explicit review and approval.
- Never log or print private phone numbers, identity-document URLs, exact private addresses, tokens, or credentials.
- Do not commit production exports or customer data to this repository.

## Source-to-target mapping (provisional; requires schema owner approval)

### Public property projection
- Keep only reviewed public fields: listing title/description, district/block/panchayat/village (only if approved), category/class, public area/price values and units, road/facing/landmark only if approved, reviewed public image URLs, listing status/approval state, public-safe verification flag, and timestamps.
- Exclude seller/owner/agent/admin IDs, phone/name/contact, identity or ownership documents, consent acceptance records, internal review notes, and private media URLs.

### Private property record
- Keep only necessary seller/owner/agent linkage, contact details, document references, consent records, internal review metadata, and property ID.
- Access rules and trusted assignment sources must be validated separately before this collection is populated.

### Public rental projection
- Keep reviewed rental type/title/locality, public-safe description, rent/deposit, area/furnishing/parking/availability, reviewed public image URLs, status and timestamps.
- Exclude phone, exact private address, identity documents, and internal review data unless an explicit publication policy authorizes them.

### Private rental record
- Keep necessary owner/agent linkage, contact details, exact address if needed, and internal review metadata.

## Scaffold acceptance requirements

A future implementation must:
1. Accept JSON fixture input only for its first version.
2. Validate required keys and field types before mapping.
3. Use explicit allowlists, never a generic object copy or blacklist-only filtering.
4. Report record counts, unknown keys, missing values, invalid values, and whether a record would be skipped for manual review.
5. Validate public outputs against the public allowlist and assert sensitive keys are absent.
6. Produce a summary only; avoid writing full private values to stdout or report files.
7. Be deterministic and idempotent.
8. Include fixtures with both valid and invalid cases, including accidental phone/document fields in public data.
9. Include unit tests for mapping and validation.
10. Keep actual Firestore writes in a separate future phase requiring review and explicit approval.

## Decisions required before real migration

- Approve exact public property and rental field allowlists.
- Decide whether village, landmark, khata/plot, exact address, owner name, phone, and public images can be exposed.
- Confirm trusted owner and agent assignment source.
- Confirm private collection access and UI read/write compatibility.
- Confirm staging project, backup restore test, and rollback owner.

## Current status

- Phase 1 CI tests: 18 passing.
- Phase 2 isolated proposal tests: 15 passing.
- This document is not a migration implementation and does not establish production readiness.
- No production Rules, Firebase data, or website deployment changed.
