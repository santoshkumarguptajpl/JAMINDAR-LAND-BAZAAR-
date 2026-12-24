# Phase 1 Security Migration — Live Portal Gap Audit

**Date:** 2026-12-24  
**Branch:** `feature/secure-auth-phase-1`  
**Scope:** Current homepage, agent portal, admin dashboard, and Firestore Phase 1 rules.  
**Status:** Audit only. No production rules or deployment were changed.

## Verified current findings

### 1. Agent portal remains legacy localStorage authentication
File: `agent.html`

- Signup stores agent credentials and profile in browser `localStorage` under `jlb_agents_db`.
- Password is stored as clear text in browser storage.
- Login compares the submitted password against that locally stored value.
- Dashboard restores a session from `current_jlb_agent` without Firebase Auth token validation.
- Profile edits and password changes are written to localStorage only.
- The portal has no Firebase Auth/Firestore integration in this file.

**Risk:** Browser-side values can be altered by the user; this cannot prove an approved agent identity to Firestore rules or the server.

### 2. Admin dashboard remains legacy localStorage moderation
File: `admin.html`

- It reads property records from `jlb_saved_properties` in localStorage.
- Approve/reject buttons update the local browser record only.
- The page initializes Firestore but does not authenticate an admin or use Firestore for moderation actions.
- No Firebase Auth guard or active Admin profile check is implemented in this page.

**Risk:** This is not secure cross-user moderation and does not match the Admin-only Firestore update/delete policy. Treat this page as a legacy/demo interface until migrated.

### 3. Firestore rules currently authorize secure listing creation, not the full legacy UI
File: `firestore.rules`

- Owner listing creation requires an authenticated UID with an active Owner document and exact pending listing fields.
- Agent listing creation requires Firebase Auth and an active, approved Agent document.
- Owner/Agent property and rental update/delete remain Admin-only.
- Public read is restricted to approved listing documents.
- These rules can block old localStorage-only workflows; this is intentional fail-closed behavior until the client is migrated.

### 4. Automated emulator tests are not yet verified as passing
- Test harness and coverage are present in `package.json`, `firebase.json`, and `tests/firestore.rules.test.js`.
- The current environment could not clone the GitHub branch because network DNS access to GitHub was unavailable.
- Therefore `npm install` and `npm run test:rules` were **not executed** here. Do not treat the committed test suite as a passing test result.
- The Vercel Preview build for commit `ec775fcfbb1ade030c8d476e89537e0f62dcb203` is confirmed **READY**. A successful Vercel build does not validate Firestore rules or client security.

## Safe migration order

1. Run the Firestore Emulator suite in a network-enabled local environment and fix all failures.
2. Migrate Agent signup/login to Firebase Auth; create only pending/inactive Agent profiles; make profile, district, approval, and status server/Admin-controlled.
3. Add Firebase Auth session guard to Agent portal and replace localStorage-only profile/listing writes with Firestore operations matching the approved rules.
4. Migrate Admin portal to Firebase Auth plus a trusted Admin document. Moderation must use authenticated Firestore writes and server timestamps; remove localStorage approval as a source of truth.
5. Reconcile exact client property/rental payload schemas with rules before enabling create/edit workflows.
6. Split public listing fields from private seller contact and land-document fields before exposing sensitive data. Firestore rules cannot hide selected fields within a document that is publicly readable.
7. Re-test anonymous, unapproved, approved Agent, active Owner, and Admin paths in Emulator; inspect Preview end-to-end; only then prepare a separate production release review.

## Release decision

**Not production-ready for publishing these draft Firestore rules.** Current preview is only a static/build preview; emulator tests and legacy portal auth/moderation migration remain outstanding. Production deployment and Firebase Production Rules publication have not been performed.
