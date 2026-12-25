# Phase 103 — Agent Portal Password Handling & Legacy Plaintext Credential Migration Plan

**Date:** 2026-12-25  
**Scope:** `agent.html` registration, login, profile password change, and browser localStorage  
**Current source SHA:** 1741c1acb921a33dd32845a543fbaa74f3e88604  
**Type:** Security review and migration plan; no credential-storage code changed in this phase.

## Current verified behavior
- Signup stores `password: pass` in each agent record in `jlb_agents_db`.
- Login compares the submitted password against the stored browser-side record.
- Profile password change writes the new password into that same local agent record.
- Session snapshot helper removes the password from `current_jlb_agent`, but this does not remove the credential from the main local database.
- All of the above are client-side and can be inspected or modified by anyone with browser access/devtools or script execution on the same origin.

## Why a client-only hash patch is not a production fix
Moving a password through a browser hash function would still leave the local database and login verifier under user control. It would not establish server-side identity, secure account recovery, or enforce authorization. Therefore this phase intentionally does not pretend a client-only hash change makes the portal secure.

## Recommended migration path
1. Create Firebase Authentication users using phone/email verification or a supported secure sign-in method; do not copy old plaintext passwords into Firebase.
2. Existing agent records should enter a migration state and require account claim/reverification. Verify the agent's phone/email through Firebase Auth before linking a legacy profile.
3. Store only profile fields and Firebase UID in Firestore; never store passwords in Firestore, localStorage, or profile documents.
4. Enforce access with Firestore Rules: agent may read/update only their own profile; admin approval/status changes must be restricted to trusted admin claims or server-side functions.
5. Replace local password comparison and local session restore with Firebase Auth state handling; use auth persistence options intentionally.
6. Provide password reset through Firebase Auth, not a local password field that silently edits a browser record.
7. Before removing the legacy local database, provide a tested migration/export path for non-sensitive profile fields and explain that users must reverify/claim accounts.
8. Test using Firebase Emulator Suite and staging: signup, verified claim, login/logout, password reset, unauthenticated access, cross-user reads/writes, admin authorization, malformed legacy data, and rollback.

## Interim handling
- Do not use this LocalStorage login for real customer/agent data or production access control.
- Treat existing browser records as untrusted prototype/demo data.
- If credentials were reused elsewhere, advise users to change those reused passwords.

## Limitations
Static source review and architecture recommendations only. No Firebase project configuration, live records, browser execution, emulator, or deployment were inspected/tested.

## Next phase
**Phase 104 — Agent Portal Migration Readiness Checklist & Firestore Authorization Requirements**
