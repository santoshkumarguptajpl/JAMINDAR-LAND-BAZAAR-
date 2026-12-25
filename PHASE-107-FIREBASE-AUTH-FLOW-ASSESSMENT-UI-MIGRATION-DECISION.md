# Phase 107 — Firebase Authentication Flow Assessment & UI Migration Decision

## Current verified state
- `agent.html` now imports Firebase compat App/Auth/Firestore SDK and exposes `window.jlbFirebase.ready/auth/db`.
- Existing login/signup still uses phone + password against `jlb_agents_db` in LocalStorage.
- Signup form asks name, 10-digit phone, district and password; it has no required email field.
- Firebase project config is copied from the site's existing `index.html` configuration.
- Firebase Email/Password Auth cannot directly authenticate a plain phone-number + password pair without a secure identity mapping or a separate supported phone-auth design.

## Phase outcome
This phase is a compatibility and safe-migration assessment. Auth handlers were not switched in-place because the current UX lacks an email field and Firebase Console provider/domain state and Firestore Rules are not verified. An unplanned replacement would risk breaking agent access or creating accounts that cannot be recovered.

## Safe recommended flow
1. Decide the primary sign-in identifier: verified email + password, or phone-based Firebase phone authentication (SMS verification). Avoid a client-only phone-to-email lookup.
2. For email/password: add required email to signup; login accepts email; validate it; call Firebase Auth create/sign-in APIs; password reset uses Firebase Auth sendPasswordResetEmail.
3. Create/read `agents/{uid}` profile only after Auth identity exists; initial `status: "pending"`. Store no password.
4. Use Auth state observer to restore session. Logout calls Auth signOut; clear legacy local session.
5. Map common Firebase errors to Hindi user-friendly messages; never display raw sensitive error details.
6. Gate dashboard access by Firestore profile status and Rules; pending accounts should see a pending-approval screen, not active partner privileges.
7. Do not automatically import legacy `jlb_agents_db` passwords. Require secure account recreation/verification and profile onboarding.

## Firebase calls planned (not yet activated)
- Signup: `createUserWithEmailAndPassword(email, password)`
- Login: `signInWithEmailAndPassword(email, password)`
- Reset: `sendPasswordResetEmail(email)`
- Logout: `signOut()`
- Session: `onAuthStateChanged(auth, callback)`

## Preconditions for implementation
- Confirm the preferred identifier and whether signup should require email.
- Verify Email/Password provider enabled and authorized domains in Firebase Console.
- Confirm Rules enforce UID ownership and prevent agent self-approval / role escalation.
- Test in staging with a new account, invalid password, reset email, reload, logout and cross-user access attempts.

## Scope caveat
No Auth calls were connected to the live forms in this phase. Repository source was reviewed; browser execution, Firebase Console settings and deployed Rules were not tested. Legacy LocalStorage auth remains insecure and should be treated as temporary only.
