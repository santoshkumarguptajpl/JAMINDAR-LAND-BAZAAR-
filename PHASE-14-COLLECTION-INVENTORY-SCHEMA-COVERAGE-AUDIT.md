# Phase 14 — Collection Inventory & Schema Coverage Audit

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `security/agent-firebase-auth-migration`  
**Audit basis:** Rules draft, agent auth migration notes, Phase 8 mapping specification, and fixture-only mapper source  
**Status:** Partial source-code inventory only — NOT a live Firebase inventory

## Important limitation
This audit reads repository artifacts only. It does not connect to Firebase, enumerate production collections, count live documents, inspect subcollections, or validate the deployed app's complete data model. Names below are either explicitly present in branch artifacts or proposed in migration documentation; they must not be treated as proof that the live database contains them.

## Collection / record families visible in branch artifacts

| Collection / family | Evidence in branch | Intended data class | Coverage status |
|---|---|---|---|
| `admins/{uid}` | Firestore Rules draft | Trusted admin authorization marker (`active`) | Rule path identified; live inventory and admin lifecycle unverified |
| `users/{uid}` | Firestore Rules draft | Basic authenticated user profile | Draft schema exists; live records and linked app workflows unverified |
| `owners/{uid}` | Firestore Rules draft | Owner profile, pending self-registration | Draft schema exists; owner/listing linkage unverified |
| `agents/{uid}` | Agent Auth migration notes and rules draft | Agent profile, pending/approved state | Preview schema exists; live data and listing linkage unverified |
| Property listings | Rules draft, Phase 8 spec, local property fixture mapper | Public property listing plus proposed private owner/contact metadata | Public allowlist only partially represented; private mapping and actual collection path not confirmed |
| Rental listings | Phase 8 spec, local rental fixture mapper | Public rental listing plus proposed private owner/contact metadata | Public allowlist only partially represented; private mapping and actual collection path not confirmed |
| Enquiries | Firestore Rules draft | Customer inquiry with contact and listing context | Draft payload/rules schema exists; privacy retention and actual collection path unverified |
| Reviews | Firestore Rules draft | Customer rating/comment with moderation state | Draft schema exists; actual collection path and moderation lifecycle unverified |
| Private property/rental metadata | Phase 8 proposal only | Restricted contacts, ownership/agent links, documents, consent, internal review | Proposed target families; exact names, fields, and source records not established |

## Coverage gaps / unknowns
- Live Firestore root collections, nested subcollections, document counts, and schema versions are unknown.
- Actual production paths may differ from the draft paths above.
- Order, saved/favorite property, payment, commission, transaction, notification, chat, verification/document storage, audit-log, and support/report collections are **not confirmed or ruled out** by this repository-only audit.
- Firebase Storage buckets, object paths, access rules, download URLs, and orphaned uploads are not inventoried.
- Auth accounts versus Firestore profile records are not reconciled; deleted, disabled, unverified, duplicate, or orphaned accounts are not counted.
- Property/rental references to owners, agents, enquiries, and media are not mapped or checked for broken links.
- Legacy fields, nested maps/arrays, unknown fields, and old status values need a schema sampling plan and safe classification.
- No production data or personal information should be copied into GitHub fixtures or audit reports.

## Safe next inventory procedure (future, separately reviewed)
1. Agree on a least-privilege, read-only inventory method and exact project/environment; do not use write-capable migration credentials.
2. Capture collection and subcollection paths, approximate counts, field-name/type summaries, schema variants, and timestamps only; exclude field values that contain personal data or secrets.
3. Inventory Auth users and Storage objects separately, recording counts and linkage status without exporting credentials or private content.
4. Compare observed paths and field summaries with this branch matrix; add confirmed families and mark proposed/absent items explicitly.
5. Review data minimization, access control, and retention implications before planning migration mappings.
6. Store the sanitized inventory outside public repository history unless owner and security reviewers approve its placement.

## Decision
**NO-GO for production migration.** This is a repository artifact inventory, not proof of complete source schema coverage. Production Firebase remains untouched. A full inventory requires a separately approved read-only review and evidence of complete collection, subcollection, Auth, and Storage coverage.
