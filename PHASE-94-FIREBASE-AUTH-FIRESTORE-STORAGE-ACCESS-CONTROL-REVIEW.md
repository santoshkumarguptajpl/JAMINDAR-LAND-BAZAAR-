# Phase 94 — Firebase Auth, Firestore Rules & Storage Access-Control Review

**Date:** 2026-12-25  
**Branch:** main  
**Scope:** Current repository source review plus earlier screenshot-based Rules findings  
**Status:** Static review only. No Firebase Console access, rules deployment, database mutation, or live permission test performed.

## Evidence and source files
- `index.html` fetched from `main` (blob SHA `27602665376650d3ef3baa7ff3f61a001a6eb2bd`, 223,344 characters)
- `admin.html` fetched from `main` (blob SHA `4a5e1add5126e2b697b8eb8b5a8a32afa0487fed`)
- `agent.html` fetched from `main` (blob SHA `23e8e814677a63fcd7e0d474efca9aff836d24a4`)
- Prior repo reports: `PHASE-1-FIRESTORE-RULES-REVIEW.md` and `PHASE-1-FIRESTORE-COLLECTION-INVENTORY.md` (original Rules review was screenshot-based, not complete raw Rules text).

## Firebase client configuration
- Main `index.html` initializes Firebase compat SDK and includes a client configuration object containing Firebase project identifiers and a web API key.
- Firebase web configuration/API key is normally client-visible and is not a service-account credential. Its security depends on API restrictions, Auth, Firestore Rules, and Storage Rules. Do not put service account private keys or Admin SDK credentials in frontend files.
- No credential rotation or console-side API restriction check was performed.

## Authentication flows observed in main page
- Owner registration creates Firebase Auth account, then writes `owners/{uid}` with role/active fields and sends email verification.
- Owner login reloads Auth user, checks `emailVerified`, then checks owner document `active === true`.
- Owner password reset uses Firebase Auth email reset.
- Admin gate in source uses Firestore admin document and active status (previous rule review described `admins/{uid}.active`).
- Agent login/registration appears Firebase-backed in the main `index.html`; inspect its full role claim and rule enforcement before trusting client-side state.

## Collection-level security requirements (do not implement from this report alone)
- `admins`: client must not self-create or self-promote an admin; bootstrap/role assignment must be trusted out-of-band.
- `owners`: user can access only their own record; protected role/active fields cannot be self-edited.
- `agents`: user can submit own pending application; only trusted admin may approve, activate, or change role.
- `properties` / `rentals`: public reads limited to approved/verified public fields; owners/agents can submit and edit only permitted owned/assigned records; moderation, verification and deletion are admin-only.
- `propertyEnquiries`: public create only with strict schema/size validation; customer contact data must not be publicly readable; admin/authorized handlers only may read or update.
- `siteReviews`: public create with rating/comment/length/status/time constraints; only approved records public; moderation admin-only.
- Rules must be compatible with the exact client queries. Firestore Rules are authorization checks, not filters that silently remove unauthorized records.

## High-risk architecture observations
1. Repository root fetch did not locate `firestore.rules`, `storage.rules`, or `firebase.json`. This means the repo snapshot cannot establish the deployed policies; it does not prove that Firebase Console has no rules.
2. Standalone `admin.html` uses browser `localStorage` for saved property data while it initializes Firestore. It must not be treated as a secure cloud-backed moderation authority without reviewing the full flow and server-enforced permissions.
3. Standalone `agent.html` stores agent records and current agent session in `localStorage`; source includes a password field compared against a locally stored agent record. This is not secure authentication and can be bypassed/manipulated by the browser user. Do not use this portal for real agent identity, access control, or sensitive data until migrated to Firebase Auth and server-enforced rules.
4. The main app sets a client-side role/session marker in `sessionStorage` after login. This can guide UI state only; it must never be an authorization source. Every privileged read/write must be enforced by Firebase Rules or trusted backend.
5. The app collects buyer enquiry contact information. Access controls, retention, abuse/rate protections, and privacy notice need review in deployed configuration.

## Storage access-control review
- Storage Rules file was not found in the repository root snapshot; deployed rules were not available for inspection.
- Main client config points to a Firebase Storage bucket. This report does not verify whether uploads are enabled or which paths/policies are active.
- Required checks: authenticated uploader identity; per-user/role path ownership; content type and size limits; no public arbitrary writes; safe public read policy for listing images; delete/update restrictions; App Check or abuse mitigation where appropriate.
- Do not store sensitive land records, ID documents, or private customer data in publicly readable image paths.

## Required next evidence before a rules patch
1. Copy/export the full current Firestore Rules and Storage Rules directly from Firebase Console (never use reconstructed screenshot/OCR text for deployment).
2. Confirm project ID and production vs test project before any change.
3. Map each exact collection/path and query/write shape to intended roles.
4. Run Firebase Emulator or a separate test project with unauthenticated, owner, pending-agent, approved-agent, and admin test identities.
5. Verify denied cases: self-admin promotion, owner altering verification, agent activating self, public enquiry reads, unapproved listing reads, cross-user data access, arbitrary Storage writes/deletes.
6. Review API key restrictions, App Check configuration, Authentication provider settings, and password/verification flows in Console.
7. Migrate or disable standalone localStorage-based admin/agent pages before production use.

## Result
This phase documents the current code and policy evidence gaps. **No Firebase Rules or Storage policy was edited or published.** No live user records were accessed or changed.

## Next phase
**Phase 95 — Legacy Admin/Agent LocalStorage Authentication Risk Review & Migration Plan**
