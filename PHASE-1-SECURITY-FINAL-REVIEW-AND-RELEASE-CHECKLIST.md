# Phase 1 — Final Security Review & Release Checklist

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Scope:** Firestore/Auth security preparation; not production deployment.

## Final review state

- High-security Rules draft is retained at `drafts/firestore.rules.high-security.phase1`.
- Enquiry create validation has been aligned to the current `index.html` form's exact field names, including `propertyDocId` and `updatedAt`, while constraining values and denying extra keys.
- Default-deny catch-all remains.
- Admin authority is based on trusted `admins/{uid}.active` record; client-supplied role strings and localStorage are not authorization.
- Property and rental create/update/delete remain Admin-only in this review draft. This is intentional fail-closed behavior until Owner/Agent listing write schema and moderation update payloads are refactored and tested.
- Owner profile writes remain Admin-only; Agent self-create is pending/inactive only; client cannot self-approve.
- Public property/rental/review reads require approved status; Admin reads all.
- Admin-only listing deletion policy is preserved.
- Private enquiry reads and status updates are Admin-only.

## Compatibility warning

These Rules are stricter than the current client in several areas and will block Owner/Agent property posting, Owner self-registration/activation, legacy Agent/Admin localStorage portal actions, and potentially other writes not explicitly covered. Do not publish as-is to the live Firebase project until the application code is migrated and emulator tests pass.

The main site stores seller name, seller phone, and a `documents` field in property documents. Firestore Rules cannot hide selected fields from public readers. Before making approved property documents public, move personal contact and identity/document data to a private collection or backend-mediated access pattern.

## Required validation before release

1. Set up Firebase Emulator Suite in a local development environment; this repository branch currently has no confirmed `firebase.json` or `package.json` emulator setup.
2. Compile/validate the Rules using the Firebase Emulator or Rules Playground.
3. Test unauthenticated visitor: approved listing read succeeds; pending listing read denied; all writes denied except valid public enquiry/review submission.
4. Test Owner: own profile read only; listing create/update denied under current conservative draft; delete denied; cannot modify status/verified/approval fields.
5. Test Agent: pending/inactive profile cannot post; cannot approve self; listing delete denied.
6. Test Admin with active trusted admin document: all listing/rental moderation and enquiry management allowed; admin profile itself cannot be client-written.
7. Test malformed and malicious enquiry payloads: missing consent, invalid phone, oversized text, wrong source/status/timestamps, added unexpected field, and direct seller contact tampering must fail.
8. Test query compatibility: public queries must explicitly filter `status == 'approved'`; Rules are not query filters.
9. Back up current production Rules and review current site functions that will be blocked.
10. Only after successful tests, obtain owner approval and publish separately; then smoke-test login, public listings, listing submission, admin approval, enquiries, and rentals.

## Release status

**Review package ready; not emulator-tested; not published; not live-site deployed.** No production Firebase Rules or website deployment was changed by this commit.
