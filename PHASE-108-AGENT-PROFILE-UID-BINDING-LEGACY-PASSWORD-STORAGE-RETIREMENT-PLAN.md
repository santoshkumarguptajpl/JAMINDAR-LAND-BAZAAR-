# Phase 108 — Agent Profile UID Binding & Legacy Password Storage Retirement Plan

## Repository review
- `index.html` already implements Firebase Agent registration and login using Email/Password Auth.
- Registration creates `agents/{user.uid}` with `uid`, name, email, phone, role=`agent`, active=false, status=`pending`, emailVerified=false and server timestamps; it sends verification email and signs out.
- Login checks email verification, loads `agents/{uid}`, requires active=true and status=approved, then sets role/UID in sessionStorage for page UI.
- `agent.html` remains a separate legacy portal. It still reads/writes `jlb_agents_db` in localStorage and its records include plaintext passwords. The current profile update can update password in that local DB.
- This means the Firebase model already exists in the main site, but the standalone Agent Portal is not yet using it.

## Phase 108 outcome
Report-only review; no risky profile migration was applied to `agent.html`. The correct target is to consolidate Agent authentication/profile workflows onto the existing Firebase path, not create a parallel account store or copy legacy passwords into Firestore.

## UID-bound profile rules
1. Auth user UID is the sole document key: `agents/{uid}`.
2. Profile updates should whitelist editable fields only: name, phone/WhatsApp, district, block, bio, updatedAt.
3. Client may not write UID, role, active, status, approval/rejection metadata, emailVerified or createdAt on profile updates.
4. Registration creates status=pending and active=false; only trusted admin authorization can approve.
5. Password changes/resets go through Firebase Auth, never profile writes.
6. Firestore Rules must require request.auth.uid == document ID for self profile access and constrain field changes; admin actions require a trusted role mechanism, not a browser flag.
7. Treat old localStorage records as unverified profile hints only. Do not import their passwords or use them to claim Firebase accounts.

## Recommended next implementation
- Make `agent.html` route users to the Firebase-backed Agent section of `index.html`, or refactor it to use the same Auth + profile functions and fields.
- Remove old local signup/login and password-in-profile controls after a verified transition plan.
- Add profile read/update by Auth UID and display pending/approved status.
- Test rules with two accounts to confirm one agent cannot read or modify another agent's profile or self-approve.

## Verification and limitations
- Source review only; no browser session, Firebase Console or Rules emulator test was performed.
- Firebase Auth and profile code in `index.html` are present in repository source; actual production provider/rules state remains unverified.
- Until the standalone portal is retired or migrated, legacy LocalStorage authentication remains a parallel insecure path.
