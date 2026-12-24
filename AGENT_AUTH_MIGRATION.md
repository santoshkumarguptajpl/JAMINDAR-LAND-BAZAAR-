# Agent Firebase Auth Migration — Preview Checklist

## Scope
`agent-auth-v2.html` is a separate preview page. Existing `agent.html` and production routes remain untouched. This is a migration draft, not a production-ready release.

## Firebase prerequisites
1. Firebase Console → Authentication → Sign-in method: enable Email/Password.
2. Authentication → Settings → Authorized domains: verify the Vercel preview hostname and production domain before testing from those origins.
3. Confirm Firestore project is `jamindar-land-bazaar`.
4. Never grant Admin role from public signup. Admin activation must use a trusted Firebase Console/Admin SDK process.

## Agent profile
Signup creates `agents/{Firebase Auth UID}` with `uid,name,phone,email,role,active,status,emailVerified,createdAt,updatedAt`. Initial state is `role: agent`, `active: false`, `status: pending`. Firebase Auth email verification is checked independently at login. Users cannot self-approve.

## Rules update
The branch draft now restricts agent self-registration to the exact profile keys and validates name, phone, email, role, inactive/pending state, and server timestamps. This has NOT been tested in Firebase Emulator and must not be published yet. It may affect existing marketplace workflows.

## Required tests — not yet run
- Signup creates Auth user and pending agent profile; bad name/phone/password rejected.
- Verification email and password-reset email work.
- Unverified login blocked; verified pending/inactive/wrong-role user denied; approved agent allowed.
- Agent cannot self-change role, active/status, UID, or approval fields.
- Duplicate signup, network interruption, and profile-write failure handled.
- Existing public property, enquiry, review, owner signup, agent listing, and admin workflows remain functional.
- Public property documents do not expose private seller contact or property-document fields.

## Rollback
Keep preview and rules on migration branch until emulator tests, schema review, and approval workflow are complete. Do not replace `agent.html`, promote preview, or publish Firestore rules just because Vercel build is READY.
