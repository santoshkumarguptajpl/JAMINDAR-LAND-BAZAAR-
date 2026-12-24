# Secure Admin & Agent Migration — Source Audit Findings

Repository: `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`
Branch reviewed: `feature/secure-auth-phase-1`
Scope: Read-only source review of `index.html`, `agent.html`, and `admin.html`.
Status: Findings documented only. No production code, Firestore Rules, database records, or Vercel deployment changed.

## Findings

### 1. Main website (`index.html`) uses Firebase Auth and Firestore
- Firebase compat SDK configuration and initialization are present.
- Admin login uses Firebase email/password, checks email verification, then checks `admins/{uid}.active === true`.
- Owner login checks the `owners/{uid}` document and requires `active === true`.
- Agent login checks `agents/{uid}` and requires both `active === true` and `status === "approved"`.
- Property submissions are written to Firestore `properties/{customId}`.
- The submitted property payload includes role/owner/agent identity fields and status/verification fields. These must be validated server-side by Rules, not trusted merely because the browser sets them.

### 2. Legacy agent portal (`agent.html`) requires migration
- It contains a phone/password login and signup UI distinct from the Firebase email/password flow in `index.html`.
- The portal displays an “Active Partner” state in its UI. A client-rendered label is not proof of server-side approval.
- Before using this portal for real agent accounts, inspect its remaining script and migrate authentication/profile reads/writes to Firebase Auth + Firestore with Rules-enforced approval. Do not store plaintext passwords in localStorage or Firestore.

### 3. Legacy admin portal (`admin.html`) is not a secure shared moderation source
- Its property moderation code reads `jlb_saved_properties` from browser `localStorage`.
- Approve/Reject writes back to that localStorage key, not to Firestore.
- Therefore its moderation state is browser-local and does not represent a shared, authoritative Firebase approval.
- The shown file calls `firebase.firestore()`; verify Firebase SDK/config initialization in the full page before use. Never rely on a hidden UI or local flag for admin authorization.

### 4. Firestore Rules review items
- `/users/{userId}` currently permits an owner to update their whole document. If it contains `role`, `admin`, `active`, or other privilege fields, a user may attempt privilege escalation unless field-level restrictions are added.
- Owner create rules should restrict allowed keys and enforce safe initial role/status/active values.
- Agent create rules should restrict allowed keys and enforce immutable UID plus pending/inactive state.
- Property/Rental owner updates must preserve ownership and prevent changes to approval, verification, moderation, or privileged identity fields.
- Public reads must only expose approved records; private contact/document fields may need a separate access model if public listing documents contain them.
- Site review create validation is a useful baseline, but consider abuse/rate limiting and safe rendering of user-provided name/comment fields.

## Safe migration sequence
1. Confirm actual deployed Firestore Rules and all collection/document field schemas.
2. Back up the current Rules and test revised Rules in Firebase Emulator or a separate test project.
3. Migrate the legacy agent portal to Firebase Auth; require admin-approved agent status on every protected operation through Rules.
4. Replace legacy admin localStorage moderation with Firestore reads/writes, and require active-admin authorization through Rules for every moderation write.
5. Review public listing data for exposure of phone numbers, identity details, and uploaded documents.
6. Test owner, agent-pending, agent-approved, ordinary-user, and admin cases, including denied privilege changes.
7. Only after test results and owner approval, open a PR and plan deployment. Do not merge or publish automatically.

## Important
Firebase web config values such as the API key are generally identifiers, not server secrets; security depends on correctly configured Auth, Rules, and any backend services. Never commit service-account keys, private credentials, or passwords.
