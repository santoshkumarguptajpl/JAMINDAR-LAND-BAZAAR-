# Secure Admin Portal Draft — Firestore Moderation

Repository: `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`
Branch: `feature/secure-auth-phase-1`
Status: Isolated implementation draft; not connected to production UI and not deployed.

## What this draft is intended to do

- Authenticate an administrator through Firebase Authentication.
- Require an active `admins/{uid}` Firestore record before showing the dashboard.
- Subscribe to the `properties` collection and show pending/approved/rejected records.
- Approve or reject by changing the agreed moderation fields in Firestore.
- Mark a listing verified/unverified through a separate admin action.
- Keep loading, empty, denied, and error states visible.
- Escape user-provided text before inserting it into a table.
- Never save passwords or admin session credentials in localStorage.

## Important integration requirements

1. Confirm the exact live property schema and whether moderation uses `status`, `approvalStatus`, or both. This draft should not guess and write mismatched fields.
2. Confirm the complete deployed Firestore Rules and test admin authorization in Firebase Emulator or a separate test project.
3. Ensure only active admins can change moderation/verification fields at the Rules layer. UI checks are not security controls by themselves.
4. Confirm whether the admin record is `admins/{uid}` and whether `active === true` is the current intended authorization.
5. Ensure public listing reads never reveal private seller data or uploaded identity/land documents unintentionally.
6. Before integration, test denied writes using a normal account and an inactive admin account.

## Draft UI

This draft uses Firebase Auth and Firestore compat SDK 9.23.0, matching the current main website's SDK approach. It is a separate file and does not replace `admin.html` or alter `index.html`.

## Not done

- No Firestore Rules were changed.
- No live records were approved/rejected/verified.
- No production portal was replaced.
- No merge to main and no Vercel deployment.
