# Phase 1 — Property Listing Write Schema & Rules Blockers

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Reviewed source:** `index.html` on `feature/secure-auth-phase-1`  
**Status:** Source-derived schema review. No live Rules or records changed.

## Confirmed property submission payload fields

The property submission code builds a `properties` document with these observed fields:

`propertyId, sellerId, ownerId, agentId, adminId, listedByRole, sellerName, sellerPhone, title, description, district, block, panchayat, village, khata, plot, category, classType, area, areaVal, areaUnit, price, priceVal, road, roadDetails, facing, landmark, image, images, documents, sellerDeclarationAccepted, termsAccepted, privacyAccepted, disclaimerAccepted, platformRoleAccepted, acceptedAt`

The source segment shows:
- `sellerId` is set to `auth.currentUser.uid`.
- `ownerId` or `agentId` is set based on the client-selected `postingRole`; the other field is null.
- `adminId` is also set from the client-selected role.
- Seller contact, role, property status, documents, and terms-consent fields are stored in the same listing document.
- Public reads query `properties.where("status","==","approved")`.
- Admin portal uses a full collection listener.
- Admin moderation writes `status` and `updatedAt`; the standalone draft also writes `approvalStatus`.
- Admin verification writes `verificationStatus`, `verified`, and `updatedAt`.
- Admin delete calls `properties/{id}.delete()`. The confirmed policy is **Admin-only deletion**.

## Security concerns that block final Rules

### 1. Client-selected role is untrusted
`postingRole`, `ownerId`, `agentId`, and `adminId` are client values. Rules must derive authority from Firebase Auth UID and trusted role documents—not from these fields. Reject Admin role posting from ordinary clients unless a trusted Admin workflow is explicitly supported.

### 2. Public listing document includes private contact
Approved listing documents include `sellerPhone` and seller details, and the public listing UI renders seller contact. Firestore document reads expose the entire document, not selected fields. If seller phone should be private, split public property details and private seller contact/enquiry data into separate documents or move contact access behind a trusted service. Field-level read hiding is not available in Firestore Rules.

### 3. Images and documents need an explicit privacy policy
`images` and `documents` are stored on the property record. Confirm whether `documents` is ever populated with identity, title, registry, or other sensitive files. Do not publicly expose private legal documents in approved property records.

### 4. Property status must be server/Admin controlled
Public query requires `status == "approved"`. A seller must not be able to set or change `status`, `approvalStatus`, `verified`, or `verificationStatus`. New listing status must be validated as pending/unapproved by Rules, regardless of the browser payload.

### 5. Update schema not yet fully verified
The exact Admin edit payload and any owner/agent edit payload must be inspected before writing safe update Rules. A field allowlist for create is not automatically suitable for update. Use `diff().affectedKeys()` checks and validate every permitted field/type/range.

### 6. Create timestamp and consent
Use server timestamp for `acceptedAt`/creation fields where possible. Rules can check `request.time` against server timestamp fields. Consent flags are client assertions; retain them as audit data but do not treat them as proof of legal consent without an appropriate UX and record policy.

## Proposed ownership invariant

For owner/agent-created listings, require:
- `request.auth != null`
- `sellerId == request.auth.uid`
- role is established by trusted `owners/{uid}` or `agents/{uid}` profile and current approval/active state
- client cannot self-assign `adminId` or Admin role
- identity/role fields are immutable after creation
- initial status is a fixed pending/unapproved value
- only active Admin can approve/reject, verify/unverify, or delete
- Owner and Agent cannot delete any property record

This is a policy outline, not a copy-paste Rules file. Exact collection/profile schema and current deployed Rules must be checked first.

## Required next source checks

- [ ] Fetch full `submitProperty` function and final payload including status/createdAt.
- [ ] Inspect `openAdminEditProperty` and save/update payloads.
- [ ] Inspect owner/agent property edit workflow.
- [ ] Inspect rental submission and update/delete workflow; confirm whether Admin-only deletion policy also applies to rentals.
- [ ] Inspect `propertyEnquiries` Admin update/close workflow.
- [ ] Confirm if private seller contact/documents can be split without breaking the current UI.
- [ ] Write exact Rules only after the above schema checks and obtain staging tests.

**No production Rules or site code were modified.**
