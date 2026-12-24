# Phase 1 — Firebase Auth & Dashboard Readiness Check

Review date: 2026-12-24
Branch: `feature/secure-auth-phase-1`
Scope: source-code inspection only; no Firebase Console access and no live data/rules changes.

## Confirmed in main `index.html`

- Firebase compat SDK 9.23.0 scripts are loaded for App, Auth, and Firestore.
- The existing Firebase project config uses project ID `jamindar-land-bazaar`.
- Main application initializes `firebase.auth()` and `firebase.firestore()`.
- The main app already contains Agent, Admin, Owner auth and dashboard views.
- Admin access in the data inventory is checked against `admins/{uid}.active == true`.
- Agent registration in the main app is designed to create a pending agent record, with admin approval needed before activation.
- Public property feed queries only `properties` where `status == "approved"`.

## Confirmed legacy risk

- Standalone `agent.html` stores agent records and plaintext passwords in browser `localStorage`, authenticates by comparing local values, and displays “Active Partner” without server-side approval.
- Standalone `admin.html` reads/modifies `jlb_saved_properties` in browser `localStorage`; its approval buttons do not update the shared Firestore records.
- These standalone pages can disagree with the Firebase-backed main app and must be migrated or redirected/retired before being treated as secure.

## Do not change rules yet

The current complete deployed Firestore rules text has not been provided or retrieved. Existing documentation is based on partial console screenshots and source-code collection inventory. Reconstructed rules could break current signup, listing, enquiries, rental, or review flows and risk exposing private contact/document data.

## Next safe implementation steps

1. Obtain full current Firestore Rules by copying from Firebase Console (Rules tab) into a text file or chat. Also share Storage Rules if property documents/photos are stored in Firebase Storage.
2. Confirm Firebase Authentication > Sign-in method has Email/Password enabled, and confirm authorized domain `jamindarlandbazaar.in` / Vercel domain as appropriate.
3. Test existing main-app Agent/Admin/Owner login and registration in a separate Firebase test project or Emulator.
4. Replace standalone `agent.html` with a safe link/redirect to the Firebase-backed main-app agent view, or port it to the existing Auth + Firestore code after tests.
5. Rebuild standalone admin moderation to use Auth + Firestore and admin authorization; no client-side self-assigned admin role.
6. Add/validate role and ownership rules, then test unauthenticated access, cross-user reads/writes, agent approval bypass, admin escalation, public listing privacy, and enquiry confidentiality.
7. Only merge to main and deploy after tests and owner review.

## Status

- GitHub feature branch exists.
- This report is documentation-only.
- No production files, Firebase Rules, Firebase data, or Vercel deployment changed.
