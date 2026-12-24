# Phase 1 — Auth, Profile, and Role Trust Audit

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Source reviewed:** `index.html` on this branch  
**Status:** Audit notes only. No production code, Firebase Rules, data, or deployment changed.

## Observed authentication and role flows

### Admin
- Admin signs in using Firebase Email/Password.
- UI checks `user.emailVerified`, then reads `admins/{uid}` and requires `active === true`.
- `requireActiveAdmin()` reloads Auth user and repeats the email-verified + active Admin document check before sensitive UI actions.
- Admin profile authorization is looked up by Firebase Auth UID, which is the correct direction; however, client checks are not a substitute for Firestore Rules.
- Admin records must be created/activated by a trusted out-of-band process. Rules should deny client create/update/delete of `admins/{uid}`.

### Agent
- Registration creates Firebase Auth account, then writes `agents/{uid}` with `uid, name, email, phone, role:"agent", active:false, status:"pending", emailVerified:false,` and timestamps; then sends verification email.
- Login reloads Auth user and requires verified email, matching agent profile, `active === true`, and `status === "approved"`.
- Listing and rental submit UI repeats checks for active/approved agent profile.
- Rules must not let the user set `active:true`, `status:"approved"`, trusted UID/role, verification status, admin notes, or approval timestamps during registration or self-update. Admin approval should be a separate trusted write path.

### Owner
- Registration creates Firebase Auth account and writes `owners/{uid}` with `uid, name, phone, email, role:"owner", active:true, emailVerified:false,` and timestamps; then sends verification email.
- Owner login/dashboard should also enforce email verification and active owner profile.
- **Security concern:** Owner self-registration currently submits `active:true` directly from browser code. This may be acceptable only if “active” means merely self-registered/eligible and Rules strictly constrain what that status grants. If active means admin-approved or trusted, it must not be self-set. Clarify the semantic meaning before final Rules.
- Rules must bind document ID and UID to `request.auth.uid`, restrict fields and types, and prevent role/status escalation through later profile updates.

## Client-side role state

- UI uses `sessionStorage` keys such as `jlb_role` and `jlb_agent_uid` to route dashboards/forms.
- These values are user-editable and must be treated as presentation state only.
- Every privileged Firestore read/write must be authorized by Rules using Auth UID and trusted database records, not the sessionStorage role, selected form role, or browser code.
- Property and rental forms allow role selection in the UI, then attempt profile/Admin checks before submission. Rules must independently enforce role, ownership, approval, and immutable identity fields.

## Recommended Firestore policy details

1. `admins/{uid}`: deny client create/update/delete; use trusted provisioning. Admin read should be limited to self or active Admin as needed.
2. `agents/{uid}`: self-create only with exact registration allowlist and pending/inactive defaults; self-update only safe contact/profile fields; Admin alone updates active/status/approval fields.
3. `owners/{uid}`: self-create with exact schema; decide whether active is registration state or Admin approval. Do not allow self-promotion if active is trusted approval.
4. `users/{uid}`: inspect current app usage; no self-update of role, active, Admin, verification, or moderation fields. Avoid broad self-delete unless account deletion is designed.
5. Listing and rental documents: Auth UID must match seller/owner/agent identity according to role; role and moderation flags cannot be client-forged; create should start pending; Admin-only delete.
6. Test UID mismatch, profile missing, unverified email, inactive/pending agent, owner active manipulation, selected role mismatch, Admin document forgery, and sessionStorage role manipulation in Emulator.

## Blocking decision

This is not a final Rules file. Before production-ready Rules:
- Verify complete current Firebase Console Rules and all owner/agent/admin create/update payloads.
- Decide whether Owner `active:true` is simply registration status or Admin approval.
- Confirm the exact Admin approval fields and profile update flows.
- Implement and test a deny-by-default, schema-exact Rules file in Emulator.

**No Firebase Console Rules, Firestore records, website, or Vercel deployment were changed.**
