# Phase 1 — Secure Agent Portal Draft Audit & Migration Checklist

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Reviewed file:** `drafts/secure-agent-portal-draft.html`  
**Status:** Source audit and checklist only. No live website, Firebase Auth, Firestore Rules, or production data changed.

## What the draft already does

- Uses Firebase Authentication email/password registration and login.
- Sends an email verification link after signup.
- Requests an Agent profile document at `agents/{auth.uid}`.
- Starts new accounts with `role: agent`, `active: false`, and `status: pending`.
- Provides password reset by email.
- Profile form updates name, phone, district, block, bio, and `updatedAt`.
- Reads the profile after authentication and hides the profile form unless the account appears approved and active.

## Important findings before integration

### 1. Approval status mismatch
Registration writes `status: "pending"`, while the dashboard requires `status: "approved"`. Confirm the exact canonical status values used by the Admin approval workflow and Rules. Do not support multiple spellings without a deliberate migration plan.

### 2. Email verification is sent, not yet a complete gate
The draft sends verification email, but registration immediately attempts the Firestore profile write and the user may not yet be verified. If Rules require `request.auth.token.email_verified == true`, this first write will be denied. Choose a safe flow:
- create a minimal pending profile under a tightly restricted rule, then require verified email for later access; or
- verify email first and then create profile after the user signs in again.
Do not weaken Rules broadly to fix this workflow.

### 3. Client-side role/status are not trustworthy
The browser submits `role`, `active`, and `status` during signup. Rules must validate the exact initial values and make them immutable to the agent. Approval and activation must be Admin-only or performed by trusted backend code.

### 4. Profile update needs a field allowlist
The client updates name, phone, district, block, bio, and updatedAt. Rules should permit only those keys to change, validate types and length limits, require the document UID to equal `request.auth.uid`, and reject changes to role, active, status, approval, UID, email-verification, commission, or other trusted fields.

### 5. Email and phone consistency
The draft stores an email in Firestore as well as Firebase Auth. Decide whether the profile email is informational or authoritative. If editable, it must not be used as an authentication identity. Validate phone as a string of exactly 10 digits; use server-side validation for any business-critical contact workflow.

### 6. Auth state is not authorization by itself
The UI check for `status === "approved"` and `active === true` only controls display. Every protected Firestore operation must independently require a verified identity and approved/active Agent status in Rules or trusted backend logic.

### 7. Error handling and account lifecycle
- Add a resend-verification path and clear instructions to sign out/sign in after verifying.
- Handle duplicate email, weak password, network failure, and profile-write failure without implying registration completed when it did not.
- Consider an Auth account created but profile write failed; provide a recoverable profile initialization flow.
- Add loading states and disable duplicate submit buttons.
- Avoid exposing raw backend error details to public users.

## Suggested safe Agent document schema

This is a proposed schema, not a confirmed live schema:

```js
{
  uid: "<Firebase Auth UID>",
  role: "agent",                 // immutable after creation
  name: "<validated display name>",
  phone: "<10-digit string>",
  email: "<Auth email snapshot>",
  district: "<optional bounded string>",
  block: "<optional bounded string>",
  bio: "<optional bounded string>",
  active: false,                 // trusted approval field
  status: "pending",              // trusted approval field
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}
```

Admin approval should change only trusted approval fields using a privileged Admin workflow. Agent self-updates must never be allowed to change them.

## Migration checklist

- [ ] Confirm canonical Agent status and approval fields in current Admin workflow.
- [ ] Confirm exact deployed Firestore Rules and whether email verification is required at profile creation.
- [ ] Confirm profile document fields and any additional trusted fields.
- [ ] Add Emulator tests for self-registration, self-read, allowlisted profile edit, cross-user read/write, role escalation, status escalation, inactive/pending access, and Admin approval.
- [ ] Connect the draft to a trusted Admin approval workflow only after the Admin workflow is secured.
- [ ] Test registration, verification, sign-in, password reset, approval, profile edit, and logout end-to-end in staging.
- [ ] Obtain owner approval before production integration/deployment.

**No live changes were made. This file audits the staged draft only; it is not a production-ready replacement portal.**
