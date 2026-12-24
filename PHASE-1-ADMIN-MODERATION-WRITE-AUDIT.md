# Phase 1 — Admin Moderation & Write-Path Audit

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Source reviewed:** `index.html` on this branch  
**Status:** Audit note only — NOT production Rules, NOT deployed.

## Admin property moderation currently visible in client

The Admin property table renders View, Edit, Approve, Reject, Verified/Unverified toggle, and Delete actions. The client exposes calls such as `updatePropertyStatus(...)` and `deleteProperty(...)`. The Firestore Rules must independently authorize these writes; hiding the buttons or checking a client-side role is not a security boundary.

## Property submission fields / status

The property submit payload includes listing data, `images`, `documents: []`, seller declaration/terms/privacy/disclaimer/platform-role acceptance fields, `acceptedAt`, `status`, `approvalStatus`, `verificationStatus`, `verified`, `createdAt`, and `updatedAt`.

For a non-Admin client, the current client sets:
- `status: "pending"`
- `approvalStatus: "pending"`
- `verificationStatus: "pending-admin-review"`
- `verified: false`

A Rules policy should reject non-Admin attempts to create a pre-approved or verified listing, and reject ordinary users changing moderation fields after creation. Admin moderation updates should use an explicit allowlist of fields and accepted values.

## Required authorization policy

- Public: read only approved public listing data; no update/delete.
- Owner: create a listing only with their authenticated UID as owner; edit only their own permitted business/listing fields; cannot approve, verify, or delete.
- Agent: create/edit only listings explicitly assigned to that authenticated agent UID and permitted fields; cannot approve, verify, or delete.
- Admin: approve/reject, verify/unverify, and delete property listings. Admin identity must come from trusted server-side/Admin-controlled profile or custom claims—not sessionStorage or a browser-supplied role.
- Delete: **Admin only**, as requested. Owner and Agent delete must be denied even if they own/created the document.

## Additional moderation risks to resolve

1. Confirm the exact property document keys and update payloads for Admin Edit, status change, verified toggle, and delete functions before authoring final Rules.
2. Confirm whether Admin edits preserve original `ownerId`/`agentId` and immutable creation metadata.
3. Public approved listing reads currently may expose seller contact and document fields. Firestore Rules cannot hide selected fields inside a document; move private data to a separate restricted document/collection if needed.
4. Confirm whether rentals follow the same Admin-only delete policy and inspect their exact moderation write functions separately.
5. Test every write using Firebase Emulator with unauthenticated, unrelated Owner, owning Owner, unrelated Agent, assigned Agent, and Admin identities.

## Release gate

Do not paste or publish production Rules based only on this audit. First compare this note with the complete current Firebase Console Rules, all client write functions, actual legacy documents, and the intended privacy model. Then implement and run Emulator tests. No Firebase Console Rules or live website changes were made by this audit.
