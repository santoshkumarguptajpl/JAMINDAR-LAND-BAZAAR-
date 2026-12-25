# Phase 110 — Legacy Agent LocalStorage Login Retirement & Firebase Portal Migration Plan

## Source snapshot
- `agent.html` blob SHA: `94a5d6a02af8c2634f7f4f56d1233cacd2da3608` (18,612 chars).
- `index.html` blob SHA: `27602665376650d3ef3baa7ff3f61a001a6eb2bd` (223,344 chars).
- `agent.html` still has standalone phone/password registration and login backed by `jlb_agents_db` in LocalStorage.
- It stores the password in the persistent agent record, compares it client-side during login, and allows profile password changes.
- The session snapshot omits password (prior remediation), but this does not remove plaintext password from the persistent database or create trusted authentication.
- `agent.html` includes Firebase SDK/init from Phase 106, but legacy local login/register functions remain active.
- `index.html` has Firebase Auth email verification and Firestore UID profile checks; agent access requires `active === true` and `status === "approved"`.

## Migration risks
- A direct hard switch may strand legacy agents because local records have no trusted Firebase UID/email mapping.
- Importing or copying legacy passwords into Firebase/Firestore is not recommended.
- Client-only role/status checks must not replace Firestore Rules or trusted admin authorization.
- Do not automatically approve old LocalStorage accounts based on their local record.

## Recommended controlled migration
1. Choose the canonical Agent Portal route and make it use the Firebase Auth flow already present in `index.html`; avoid maintaining two independent auth implementations.
2. Announce a migration window and require each existing agent to create/verify a Firebase account using a confirmed email/phone identity.
3. Have an administrator verify the agent's identity and manually link the Firebase UID to an approved profile; keep approval pending until confirmed.
4. Preserve only non-sensitive profile fields when migrating (name, phone, district, block, bio); do not migrate passwords, local session JSON, or local approval flags.
5. Add an explicit migration notice and safe sign-out/clear-local-session path before retiring legacy login.
6. Verify Firestore Rules, Owner/Admin trust setup, profile field allowlist, and emulator tests before routing all traffic.
7. After a tested rollout, remove legacy `jlb_agents_db` password handling and password-change code; then provide Firebase Auth password reset.

## Suggested acceptance tests
- New Firebase Agent signup, verification email, sign-out, verified login, pending approval denial, approved login, rejected/deactivated denial.
- Profile edit cannot alter UID, role, active/status, approval fields or createdAt.
- Legacy LocalStorage entry cannot authenticate or self-approve.
- Logout clears application session and Firebase Auth state.
- Rules deny unauthenticated and cross-UID access; trusted admin approval succeeds only via approved mechanism.
- Existing property/rental submission, agent dashboard, mobile layout and password reset remain functional.

## Phase result
- Report-only planning and source assessment. No authentication code was switched or deleted to avoid locking out existing users before Firebase Console, deployed Rules and migration identity flow are verified.
- No Firebase Console, emulator, browser or production login tests were run.
