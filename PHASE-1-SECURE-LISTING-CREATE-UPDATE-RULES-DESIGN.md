# Phase 1 — Secure Listing Create/Update Rules: Implementation Design

## Purpose
Translate the current main-site listing workflow into a secure Rules policy design. This is a schema-aligned review artifact, not deployable/tested Firestore Rules.

## Source schema confirmed in `index.html`
Property creation currently writes:
`propertyId, sellerId, ownerId, agentId, adminId, listedByRole, sellerName, sellerPhone, title, description, district, block, panchayat, village, khata, plot, category, classType, area, areaVal, areaUnit, price, priceVal, road, roadDetails, facing, landmark, image, images, documents, sellerDeclarationAccepted, termsAccepted, privacyAccepted, disclaimerAccepted, platformRoleAccepted, acceptedAt, status, approvalStatus, verificationStatus, verified, createdAt, updatedAt`.

Owner posting requires `owners/{uid}.active == true`; Agent posting requires `agents/{uid}.active == true && status == 'approved'`; Admin uses `admins/{uid}.active == true`.

## Security design for properties/{id}

### Create
- Require authenticated user.
- Require exact/allowlisted property fields; reject unexpected fields.
- Require `sellerId == request.auth.uid`.
- Require valid bounded strings and positive numeric `areaVal` and `priceVal`; validate `areaUnit == 'Decimal'` if that is the current UI's only unit.
- Require consent flags true and `acceptedAt == request.time`; require `createdAt == request.time` and `updatedAt == request.time`.
- Owner role: require active Owner profile, `listedByRole == 'owner'`, `ownerId == request.auth.uid`, `agentId == null`, `adminId == null`; force `status == 'pending'`, `approvalStatus == 'pending'`, `verificationStatus == 'pending-admin-review'`, `verified == false`.
- Agent role: require approved/active Agent profile, `listedByRole == 'agent'`, `agentId == request.auth.uid`, `ownerId == null`, `adminId == null`; force pending/unverified status.
- Admin role: require trusted active Admin document, `listedByRole == 'admin'`, `adminId == request.auth.uid`; only Admin may create approved listings. Do not grant trust based on client-provided role strings.

### Update
- Require current Admin OR authenticated document owner/authorized agent tied to the existing listing.
- For non-admin, preserve `sellerId`, `ownerId`, `agentId`, `adminId`, `listedByRole`, `propertyId`, `createdAt`; do not permit changes to moderation fields `status`, `approvalStatus`, `verificationStatus`, `verified`.
- Allow only a content allowlist (title/description/location/khata/plot/category/classType/area/price/road/facing/landmark/media and seller contact fields only if kept private).
- Require `updatedAt == request.time`.
- If an approved listing is edited by a non-admin, safest policy is revert it to pending through trusted backend/Admin moderation rather than letting edited content remain instantly public. Current client update code must be changed to match that lifecycle.

### Delete
- Admin only. No Owner/Agent deletion.

## Important blocking design issue
The public approved listing document currently contains seller phone, seller name, and `documents`. Firestore Rules cannot redact fields from a public document. Before public reads, move private contact and identity/document links into a separate private collection or use a trusted callable/backend flow to selectively disclose contact details.

## Current code compatibility
- Main public listener reads `properties` where `status == 'approved'`.
- Admin reads all properties.
- Existing Owner/Agent post form writes full property object with client-side status values; Rules must reject status tampering, and the client code should be refactored to omit/force pending moderation fields for non-admin.
- The current Admin edit/moderation flows update records; inspect each payload and ensure only trusted Admin is allowed to change approval/verification fields.
- Legacy `agent.html` and `admin.html` use localStorage, not the trusted Firebase workflow; they cannot be authorized by these Rules.

## Release steps
1. Refactor client create/update payloads to align with this design.
2. Separate public listing fields from private seller/contact/document data.
3. Implement concrete Rules functions after schema choices are finalized.
4. Run Emulator Suite tests for Owner, approved Agent, inactive Agent, Admin, public visitor, and malicious field/status tampering.
5. Back up production Rules and publish only after test pass and owner approval.

## No production changes
No Firebase Console Rules or live website deployment was changed as part of this design audit.
