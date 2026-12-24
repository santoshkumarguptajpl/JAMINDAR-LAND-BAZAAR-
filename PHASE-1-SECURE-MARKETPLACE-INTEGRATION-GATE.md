# Phase 1 — Secure Marketplace Integration: Implementation Gate

**Branch:** `feature/secure-auth-phase-1`  
**Date:** 2026-12-24  
**Status:** Source inspection completed; no production deployment or Firebase Rules publication authorized.

## Confirmed current client behavior

- Main marketplace is the large static `index.html` using Firebase Auth + Firestore compat SDK.
- Listing submission reads `sessionStorage.jlb_role` to select Owner/Agent/Admin behavior. This value is client-controlled and must not be used as an authorization source.
- Client checks `owners/{uid}.active`, `agents/{uid}.active/status`, and calls `requireActiveAdmin()`; these checks improve UX but do not replace Firestore Rules.
- Listing payload includes seller identity/contact fields and document arrays in the same `properties/{id}` document that approved public listings can read. Firestore Rules cannot selectively hide individual fields from a document.
- Owner registration currently writes `role:'owner', active:true, emailVerified:false` from the browser. This is self-activation and must be changed to pending/inactive; only trusted Admin provisioning/approval should activate.
- Legacy `agent.html` and `admin.html` use localStorage-only account/listing management. They are not secure production portals and must not be used to authorize real listings or moderation.
- Existing high-security draft deliberately denies Owner/Agent property writes and owner profile writes. Publishing it before the client migration would break legitimate listing/registration flows.

## Required migration sequence

1. **Role source:** remove role authorization from `sessionStorage.jlb_role`; derive UI state from Firebase Auth UID plus read-only trusted profile records, while Rules independently validate all writes.
2. **Owner signup:** create profile as `pending`/`active:false`; email verification alone must not grant activation. Admin approval uses a trusted Admin session.
3. **Agent signup:** allow only self-created pending/inactive profile with strict field allowlist; Admin approval remains trusted-only.
4. **Listing create:** Rules require authenticated UID, matching active Owner or approved Agent profile, immutable `sellerId/ownerId/agentId/listedByRole` fields, strict allowed keys/types/limits, and initial pending status. Admin creation/approval gets a separate trusted rule path.
5. **Listing update:** allow only owner/agent-owned records and explicitly editable fields; prohibit client changes to approval/verification/admin fields and identity/ownership fields. Admin moderation is separate.
6. **Private data split:** move seller phone/name, private documents, and sensitive enquiries to owner/admin-readable private collections or a trusted backend. Keep public listing documents limited to intentionally public fields.
7. **Rentals and reviews:** align current exact client payloads and moderation flow to rules; test both allowed and denied cases.
8. **Legacy portals:** replace localStorage login, profiles, and status edits with Firebase Auth + secure Firestore queries and Admin-only moderation, or disable those routes until migrated.
9. **Test & release:** run emulator suite; add regression tests for owner/agent/admin/public/rental/enquiry/review flows; back up current production rules; test staging; then get explicit owner approval before publishing Rules and promoting website.

## Release decision

**NO-GO for production Rules today.** Source review identified privilege self-assignment and public/private data mixing. Deploying the current draft would both fail to protect all data correctly and block expected workflows. This document records the exact migration work needed; it does not claim code migration, emulator pass, or live release is complete.
