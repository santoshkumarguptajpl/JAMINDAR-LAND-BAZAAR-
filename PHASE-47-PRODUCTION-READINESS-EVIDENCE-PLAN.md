# Phase 47 — Production Readiness Evidence Collection Plan

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`

## Purpose
Define the next safe, reviewable work needed to move the migration/security gate from NO-GO toward a possible GO-CANDIDATE. This is a planning artifact only; it does not authorize production activity.

## Evidence domains and acceptance criteria

| Domain | Required evidence before consideration | Safe handling |
|---|---|---|
| Firestore inventory/schema | Complete collection/subcollection inventory; document variants and field types; read/write paths; owner and access scope; unknown and excluded branches accounted for | Use sanitized schema metadata or synthetic fixtures; never paste customer/property records |
| Firebase Auth | User/role lifecycle, verification/reset flows, trusted admin provisioning, UID/profile linkage, edge-case test results | No real user exports or credential material in Git |
| Firebase Storage | Bucket/path inventory, file classes, upload/download/delete rules, public/private access and retention review | Record metadata and policy only; no personal documents or images |
| Rules review | Threat model, rule-to-route mapping, emulator coverage including deny cases, reviewer sign-off, impact on existing public workflows | Keep draft on security branch; do not publish production rules |
| Migration mapping | Source-to-target mapping for every supported collection/field variant, transformation rationale, rejected/unknown cases, dry-run counts and reconciliation | Synthetic fixture dry-run only until separately approved |
| Privacy | Data minimization, public/private field classification, exposure tests, retention/deletion and consent review | Use redacted evidence references; no raw PII |
| Backup/restore | Backup scope and timestamp, integrity check, restore rehearsal result, data reconciliation and access controls | Rehearsal in isolated/nonproduction environment; do not export production data without explicit authorization |
| Rollback | Trigger criteria, exact rollback procedure, ownership, dependency impact, rehearsal and post-rollback validation | Document only until approved rehearsal environment exists |
| Owner authorization | Explicit approval of exact target, actions, time window, backup, rollback plan and accountable reviewer | Approval must be specific; a general request to continue does not authorize live writes/deployment |

## Gate status vocabulary
- `NOT_REVIEWED`: evidence not collected or not examined.
- `DRAFT`: plan or unverified evidence only.
- `VERIFIED_NONPROD`: reviewed evidence from emulator/sandbox or synthetic test.
- `VERIFIED_LIVE`: independently reviewed evidence from the live system, with a sanitized reference and scope.
- `BLOCKED`: missing access, unknown scope, unresolved privacy/security issue, or failed rehearsal.

A validator passing does not authenticate evidence or confer production authorization. Do not mark `VERIFIED_LIVE` without a human reviewer and traceable, sanitized evidence.

## Exit conditions
1. All nine validator domains are evidenced and reviewed.
2. All collection/schema variants and relevant routes are accounted for; no unresolved unknown, redacted, or out-of-scope branches.
3. Emulator deny/allow tests and nonproduction migration reconciliation pass.
4. Privacy, backup/restore, and rollback reviews/rehearsals pass.
5. Independent reviewer signs off.
6. Owner explicitly authorizes a narrowly scoped next action.

## Current decision
**Production NO-GO / NOT READY.** Phase 46 CI success is limited to configured tests and synthetic/local fixtures. No live Firebase inspection, production Rules publishing, deployment, migration, or real-data write was performed or authorized.

## Suggested immediate safe next step
Build a sanitized, owner-reviewed inventory of collection names, document field variants, Auth roles/flows, Storage path classes, and website routes—without exporting document contents. Use it to identify coverage gaps and create synthetic tests for each known variant.
