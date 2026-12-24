# Secure Authentication Upgrade — Phase 1

## Current code review findings

- `agent.html` implements sign-up and login using browser `localStorage` (`jlb_agents_db` and `current_jlb_agent`).
- Agent passwords are stored as ordinary text in that browser storage and compared in client-side JavaScript.
- Browser-local accounts are not a server-authoritative identity system; data is not reliably shared across devices and a user can tamper with client-side state.
- The UI currently displays an “Active Partner” label after local registration; this must not be treated as admin approval or verified status.

## Recommended migration

1. Use Firebase Authentication (Email/Password or phone OTP, according to the configured Firebase project) as the identity provider. Never store raw passwords in Firestore or localStorage.
2. Keep profile and agent business data in Firestore, keyed by Firebase Auth UID. Store role and approval status only in server-controlled records.
3. Enforce authorization in Firestore Security Rules, not only by hiding buttons in the UI.
4. Provision the first admin through a trusted, one-time owner-controlled process. Never allow public registration to choose the `admin` role.
5. Add explicit agent states such as `pending`, `approved`, and `suspended`; new agents should not be presented as verified/active until approval.
6. Add password reset using Firebase's supported recovery flow; avoid custom password storage or reset codes in client-side storage.
7. Migrate existing local-only accounts only through a deliberate account recovery/registration process. Do not automatically trust browser localStorage data as verified identity.
8. Test sign-up, login, logout, reset, cross-device profile access, unauthorized reads/writes, and admin-only actions before production deployment.

## Safety and rollout

- This branch is separate from `main`; production has not been changed by this planning document.
- Before implementation, confirm the Firebase project and inspect the current Firestore rules and any existing user/agent collections.
- Implement and test in preview first. Merge to `main` and deploy production only after owner review.

## Scope of this commit

Documentation and security findings only. No login code, Firebase configuration, Firestore data, or production deployment has been modified.