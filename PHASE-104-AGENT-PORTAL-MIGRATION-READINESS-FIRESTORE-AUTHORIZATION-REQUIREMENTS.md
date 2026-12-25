# Phase 104 — Agent Portal Migration Readiness Checklist & Firestore Authorization Requirements

**Date:** 2026-12-25  
**Scope:** Current repository agent portal and planned Firebase-backed account migration  
**Verified files:** `agent.html`, `index.html`, `admin.html`  
**Type:** Readiness checklist and requirements report; no code changes.

## Repository snapshot
- `agent.html` SHA: 1741c1acb921a33dd32845a543fbaa74f3e88604; it uses `jlb_agents_db` and `current_jlb_agent` localStorage keys, with no Firebase initialization or Firestore access found in the file.
- `index.html` SHA: 27602665376650d3ef3baa7ff3f61a001a6eb2bd; Firebase config/init and Firestore references are present, but this does not show that agent portal identity is migrated.
- `admin.html` SHA: fce2fb8956a2d246e674a9e88d38f1cd8b5ad2cf; Firestore references exist, but no Firebase initialization/config was found in this file snapshot.
- Repository source review does not establish the active Firebase Console Rules or deployed runtime behavior.

## Readiness checklist
- [ ] Firebase Authentication provider configured and tested in a dedicated staging project.
- [ ] Agent account claim flow verifies phone/email and links legacy profile to Auth UID.
- [ ] Agent profile schema stores UID and non-secret profile/status fields only.
- [ ] Passwords are never persisted in Firestore or localStorage.
- [ ] Firestore Rules deny unauthenticated reads/writes by default.
- [ ] Agents can read/update only their own permitted profile fields.
- [ ] Agent cannot set their own approval, role, verification, or admin flags.
- [ ] Admin privileges are derived from trusted claims/server-side control, not browser localStorage.
- [ ] Property listing create/update/delete permissions and ownership are enforced server-side.
- [ ] Storage upload paths and file types/sizes are constrained; read policy matches listing visibility.
- [ ] Password reset/account recovery uses Firebase Auth and verified channels.
- [ ] Emulator tests cover unauthenticated access, cross-agent access, role escalation, profile edits, approval changes, and legacy migration.
- [ ] Staging smoke test and rollback/export plan approved before removing legacy data.

## Minimum policy design
- Authenticated user may read their own agent profile by UID.
- Self-service updates restricted to allowlisted profile fields.
- Role, active/approved, verification, commission, and admin fields are immutable to agents.
- Public listing reads must be intentionally scoped to published/approved records.
- Listing mutations require owner UID match and valid state transitions.
- Admin operations require trusted server-side role checks.
- Deny by default; test rules with Firebase Emulator Suite.

## Important migration safety
Do not import old browser-stored passwords into a new system. Require re-verification/account claim, create Auth identity, then migrate only safe profile attributes. Legacy browser storage is user-editable and may be incomplete or forged; treat it as untrusted input.

## Limitations
Repository files only; no Firebase Console access, rules file, secrets, staging environment, emulator, browser, or live deployment inspected.

## Next phase
**Phase 105 — Agent Portal Firebase Auth Integration Design & Safe Implementation Scope**
