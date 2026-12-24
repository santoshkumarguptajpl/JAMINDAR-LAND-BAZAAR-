# Phase 21 — Remote Read-Only Inventory Gate & Runbook

**Status:** Design/runbook only. Not authorized for live execution.  
**Branch:** `security/agent-firebase-auth-migration`

## Purpose
Define a controlled next step from synthetic fixture inventory toward a read-only inventory of the Firebase project, without making live access or migration automatic.

## Hard gates before any remote read
1. Explicit owner approval for the specific Firebase project and read-only inventory operation.
2. Confirm project ID and exact collections in scope; do not infer scope from the website or local source.
3. Use a dedicated least-privilege identity with read-only permissions; no service-account key committed to GitHub, repo secrets, logs, or fixtures.
4. Confirm security rules and admin access review are complete; record known limitations.
5. Run a local dry-run with synthetic fixture and verify summary output is metadata-only.
6. Use bounded collection/document counts, timeout, and rate limits; stop on permission errors or unexpected collection structure.
7. Never print document IDs, values, user/property identifiers, addresses, contact fields, URLs, or raw collection paths. Only approved aggregate counts and sanitized schema metadata may be emitted.
8. Store any report in an access-controlled location; do not publish it in a public commit or build artifact.
9. Independently review output and coverage gaps before considering migration design.
10. Remote inventory must remain read-only. Migration writes, rule publishing, and production deployment require separate explicit approvals.

## Stop conditions
- Credential or permission setup is unclear.
- Any private value appears in output, logs, exceptions, or artifacts.
- Collection coverage cannot be proven or a new/unexpected collection appears.
- Read-only access cannot be enforced.
- Backup, rollback, owner sign-off, or security review is missing.

## Current decision
**NO-GO for remote execution, migration, live Firestore Rules publishing, and production deployment.** This phase only documents safeguards. It does not connect to Firebase or alter the live site.
