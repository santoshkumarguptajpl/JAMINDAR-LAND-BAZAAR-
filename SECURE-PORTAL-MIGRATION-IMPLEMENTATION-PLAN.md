# Secure Admin & Agent Portal Migration — Implementation Plan

Repository: `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`
Target branch: `feature/secure-auth-phase-1`
Status: Planning artifact only. No production portal, Firestore Rules, user records, or deployment changed.

## Objective

Replace the browser-local legacy Admin and Agent portal authentication/moderation with Firebase Authentication + Firestore-backed identity and status checks, while preserving the current public website and its existing authentication flow until the replacement is tested.

## Source-confirmed legacy problems

- `admin.html` reads property records from `localStorage.jlb_saved_properties` and approves/rejects by writing back to localStorage. Those changes are not shared Firestore moderation.
- `agent.html` stores agent accounts and plaintext passwords in `localStorage.jlb_agents_db`, keeps a current agent profile in `localStorage.current_jlb_agent`, and trusts that browser-side record for login/dashboard display.
- The legacy Agent UI labels a profile as “Active Partner” without using a server-authoritative approval check.

## Proposed target design

### Authentication
- Use Firebase Authentication only; never store or compare plaintext passwords in browser storage or Firestore.
- Agent sign-up creates an Auth account and a limited Firestore `agents/{uid}` profile with server-validated initial values: `role: "agent"`, `active: false`, `status: "pending"`.
- Agent portal must show pending/rejected/approved states from Firestore and must not grant listing or other protected actions unless the profile is approved and active.
- Admin sign-in must require Firebase Auth plus an `admins/{uid}` record whose `active` value is true. The UI check is for experience only; Firestore Rules must enforce the same authorization on every privileged write.
- Use a verified email flow if the existing Firebase Auth policy requires it. Do not invent a phone/password authentication path unless phone auth is intentionally configured and tested.

### Admin property moderation
- Read records from the Firestore `properties` collection, not browser localStorage.
- Use a status filter for pending, approved, rejected, and all records based on actual stored schema.
- Approve/reject by updating only the defined moderation fields and server timestamp.
- Preserve listing owner/agent identity and all listing data; admin UI must not rewrite unrelated fields.
- Handle loading, empty, permission-denied, and network-error states explicitly.
- Render user-supplied listing text safely; avoid injecting raw values into HTML templates.

### Agent portal
- Replace localStorage account creation/login with Firebase Auth.
- Read the signed-in user's own `agents/{uid}` profile.
- Profile editing must update only an explicit allowlist of public profile fields.
- Do not let agent profile updates modify `role`, `active`, `status`, approval fields, UID, or moderation metadata.
- Logout must call Firebase Auth sign-out and clear in-memory UI state.

## Required schema confirmation before coding

Confirm the exact live/test Firestore fields and collection names for:
- `properties`: listing ID, seller display name, phone visibility, district/block/village, khata/plot, category/class, area, price, status, approval and verification fields, owner/agent IDs.
- `agents`: UID, role, active, status, name, phone/WhatsApp, email, district/block, bio, created/updated timestamps.
- `admins`: UID and active flag, plus any existing admin profile fields.

Do not expose private seller/agent contact data in public listing reads unless that is an intentional, reviewed product requirement.

## Security rules and test gates

Rules must be reviewed separately against the complete current Rules and schema; do not deploy guessed or partial rules.

Test at minimum:
1. Signed-out visitor can only read public approved listings.
2. Owner can read/update only their own permitted listing fields.
3. Pending or inactive agent cannot publish, approve, verify, or moderate listings.
4. Approved active agent can perform only the explicitly allowed agent operations on their own records/listings.
5. Ordinary authenticated user cannot set admin/agent privileges or change approval/verification fields.
6. Active admin can moderate; inactive/non-admin account is denied even if it manually calls Firestore.
7. Admin and Agent portals show permission errors cleanly and do not claim a failed write succeeded.
8. No plaintext password or privileged session/profile is stored in localStorage.

## Implementation sequence

1. Confirm current Firebase Auth setup, full Firestore Rules, and field schemas; export/back up Rules.
2. Build isolated Firebase Auth-based Agent portal draft and validate registration/profile/status paths.
3. Build isolated Firestore-backed Admin moderation draft and validate reads/approval writes.
4. Run Firebase Emulator or a separate test project with the cases above.
5. Review the diff and test results with the owner.
6. Only then replace production `admin.html` / `agent.html`, merge, or deploy with explicit approval.

## Not done in this step

- No live Firebase Rules changes.
- No Auth account creation or deletion.
- No production HTML replacement.
- No merge to `main` and no Vercel deployment.
