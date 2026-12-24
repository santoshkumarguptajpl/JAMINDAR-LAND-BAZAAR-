# Phase 1 — Secure Admin Portal Draft Audit & Approval Workflow Risks

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Reviewed file:** `drafts/secure-admin-portal-draft.html`  
**Status:** Source audit only. No production deployment, Firebase Rules, or data changed.

## What the draft currently does

- Firebase email/password login and password reset.
- Checks `admins/{auth.uid}` exists and `active === true` before showing the dashboard.
- Loads the full `properties` collection using an Admin listener.
- Filters listing rows locally by status.
- Approves/rejects by writing `status`, `approvalStatus`, and `updatedAt`.
- Verifies/unverifies by writing `verificationStatus`, `verified`, and `updatedAt`.
- Displays seller contact fields to an Admin UI.
- Escapes listing text before inserting it into HTML, reducing basic HTML injection risk.

## Findings and required safeguards

### 1. Admin UI check is not the security boundary
The check for an active Admin document controls the UI only. Every Admin read/write must be protected by Firestore Rules or a trusted backend. A user can call Firestore directly without using this page.

### 2. Admin role provisioning must be trusted
Ordinary users must not be able to create, update, or delete their own `admins/{uid}` record or set `active: true`. Provision Admins using a trusted, out-of-band process or server-side Admin SDK.

### 3. Approval writes must be narrowly constrained
The draft writes:
- `status`
- `approvalStatus`
- `updatedAt`

The Rules must verify the caller is an active Admin, validate allowed status values, and restrict the changed keys to the moderation fields. Do not allow broad Admin-like updates based only on a client-provided role value.

### 4. Verification writes must be narrowly constrained
The draft writes:
- `verificationStatus`
- `verified`
- `updatedAt`

Rules should validate the allowed verification values and require the boolean and status to remain consistent. Only active Admins or a trusted backend should be able to change them.

### 5. Full collection listener needs explicit review
The draft reads all properties. This may include pending/rejected records and seller phone numbers, documents, or other private data. Ensure only authorized Admins can read the full collection and review whether seller contact and uploaded documents are appropriate for every Admin. Public listings must not include private fields in the same document if public reads are allowed.

### 6. UI and schema mismatch risks
The UI interprets status from `status || approvalStatus || "pending"` and verification from `verified` or `verificationStatus`. The Rules and app must agree on one canonical schema. Fallbacks can mask inconsistent or malformed records.

### 7. HTML-safe values, but unsafe action identifiers still need care
The draft escapes displayed values. Action IDs are inserted into inline JavaScript handlers after HTML escaping, which is not a robust JavaScript-context encoder. Replace inline handlers with DOM event listeners and store document IDs in element data properties; do not build executable JS strings from document values.

### 8. Production admin workflow requirements
- Require verified Firebase Auth email (if chosen by project policy).
- Require active Admin authorization for reads and every moderation action.
- Log who approved/rejected/verified a listing and when; ideally use trusted server-side audit fields.
- Add reason/notes for rejection if the business workflow needs it.
- Confirm Admin MFA or stronger account protection for privileged accounts.
- Add loading/error states and prevent duplicate actions.
- Use staging/emulator tests for inactive Admin, normal user, forged Admin document, unexpected fields, invalid status values, and cross-record access.

## Proposed Admin-only action field sets

Moderation action:
```js
{ status: "approved" | "rejected", approvalStatus: sameValue, updatedAt: serverTimestamp() }
```

Verification action:
```js
{ verificationStatus: "verified" | "unverified", verified: boolean, updatedAt: serverTimestamp() }
```

These are draft payload shapes observed in the portal, not a final Rules implementation. Exact status conventions and audit fields must be confirmed against the full application.

## Release gate

- [ ] Confirm complete deployed Rules and canonical properties schema.
- [ ] Confirm whether Admins may see all seller contact/document fields.
- [ ] Confirm whether approval and verification are separate states or should be combined.
- [ ] Test Admin-only reads and writes in Emulator/staging.
- [ ] Test normal user and inactive Admin denial.
- [ ] Add audit logging and secure Admin provisioning.
- [ ] Obtain explicit owner approval before production deployment.

**No live changes were made. This audit does not certify the draft as production-ready.**
