# Phase 48 — Sanitized Inventory Worksheet (Owner/Reviewer Fill-In)

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Status: TEMPLATE ONLY — not a completed live inventory.

## Safety rules
- Do not copy/export customer, seller, buyer, agent, or property document contents.
- Do not include names, phone numbers, emails, addresses, precise land coordinates, IDs, tokens, API keys, credentials, images, or raw document samples.
- Record only structural metadata and sanitized references. If a field could contain personal data, label it `POTENTIAL_PII` and describe its purpose, not a sample value.
- Mark an item `NOT_REVIEWED` until the owner/reviewer has actually checked it in the relevant console/code.
- This worksheet does not authorize Firebase reads, exports, writes, Rules publishing, migration, or deployment.

## A. Firestore collection inventory

Copy one row per collection/subcollection, without documents or record values.

| Collection / subcollection path | Purpose | Read paths / roles | Write paths / roles | Fields (name + type only) | Potential PII? | Document variants reviewed? | Evidence ref (sanitized) | Status | Reviewer |
|---|---|---|---|---|---|---|---|---|---|
| `<path>` | `<purpose>` | `<routes/roles>` | `<routes/roles>` | `<field:type,...>` | `YES/NO` | `YES/NO/UNKNOWN` | `<ticket/doc ref>` | `NOT_REVIEWED` | `<reviewer>` |

## B. Auth roles and lifecycle

| Role / account type | Signup source | Verification required | Approval/provisioning authority | Profile path/fields (names/types only) | Sensitive claims? | Login/denial tests | Status | Evidence ref |
|---|---|---|---|---|---|---|---|---|
| `<role>` | `<public/admin/invite>` | `<yes/no>` | `<trusted process>` | `<schema>` | `<describe, no values>` | `<test IDs>` | `NOT_REVIEWED` | `<sanitized ref>` |

## C. Storage path classes

| Path pattern (no actual user paths) | Content class | Public/private expectation | Upload authority | Read/download authority | Delete authority | Potential PII/document? | Rules/tests reviewed? | Status | Evidence ref |
|---|---|---|---|---|---|---|---|---|---|
| `<generic pattern>` | `<class>` | `<private/public>` | `<role>` | `<role>` | `<role>` | `YES/NO` | `YES/NO/UNKNOWN` | `NOT_REVIEWED` | `<sanitized ref>` |

## D. Website route and data-access map

| Route/page/component | Auth required? | Data collections / Storage classes used | User role | Fields rendered publicly | Sensitive fields excluded? | Rules test ID | Status | Evidence ref |
|---|---|---|---|---|---|---|---|---|
| `<route>` | `YES/NO` | `<structural names>` | `<role>` | `<field names only>` | `YES/NO/UNKNOWN` | `<test ID>` | `NOT_REVIEWED` | `<sanitized ref>` |

## E. Variant coverage and unresolved branches

| Collection/schema/path class | Known variants count | Reviewed variants count | Unknown/redacted/out-of-scope count | Synthetic fixture/test IDs | Reviewer | Status |
|---|---:|---:|---:|---|---|---|
| `<scope>` | `0` | `0` | `0` | `<test IDs>` | `<reviewer>` | `NOT_REVIEWED` |

Do not use zero as a factual count unless verified. Replace placeholders only after review.

## F. Gate evidence status

For each of the nine gate domains, provide a sanitized evidence reference and review details. Never mark `VERIFIED_LIVE` based solely on a code review, CI pass, or an unverified owner statement.

| Gate domain | Status (`NOT_REVIEWED/DRAFT/VERIFIED_NONPROD/VERIFIED_LIVE/BLOCKED`) | Reviewer | ISO timestamp | Sanitized evidence ref | Scope approved? | Remaining gaps |
|---|---|---|---|---|---|---|
| Firestore schema coverage | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Auth coverage | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Storage coverage | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Migration mapping | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Privacy review | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Backup/restore | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Rollback | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Rules review | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |
| Owner authorization | `NOT_REVIEWED` | `<reviewer>` | `<timestamp>` | `<ref>` | `NO` | `<gaps>` |

## Current decision
**Production NO-GO / NOT READY.** This worksheet is blank by design and does not represent live system findings. CI success covers configured tests and synthetic/local fixtures only. Production changes require separately verified evidence and explicit, narrowly scoped owner authorization.
