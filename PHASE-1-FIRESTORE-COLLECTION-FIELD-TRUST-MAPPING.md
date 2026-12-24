# Phase 1 — Firestore Collection / Field Trust Mapping

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Source:** `index.html` reviewed on this branch  
**Status:** Security mapping document only. No production Rules, data, website, or deployment changed.

## Trust boundary rule

Any value written by the browser is user-controlled—even if the UI hides the field or checks it before submit. Firestore Rules must enforce the trusted identity, role, approval, moderation, and ownership independently.

## Registration profile fields

### `owners/{uid}` — observed registration payload
`uid, name, phone, email, role:"owner", active:true, emailVerified:false, createdAt, updatedAt`

**Risk:** Owner client currently sets `active:true` at signup. Clarify if this means merely “registered” or “approved/eligible.” If trusted approval, block client-set active and require Admin-only activation. At minimum, document ID and `uid` must equal Auth UID; role must be fixed; only exact safe fields allowed; timestamps must be server timestamps.

### `agents/{uid}` — observed registration payload
`uid, name, email, phone, role:"agent", active:false, status:"pending", emailVerified:false, createdAt, updatedAt`

**Required controls:** UID-bound self-create; exact allowed keys; force `active:false` and `status:"pending"`; deny user changes to role, active, status, emailVerified, approval/review fields; Admin approval only.

### `admins/{uid}`
Admin login reads `admins/{Auth UID}` and requires `active:true`. Admin authorization records must never be client-created or client-updated. Trusted provisioning only.

## Listing identity and moderation fields

### `properties/{propertyId}`
Observed client payload includes:
- Listing identifiers: `propertyId`
- Identity: `sellerId, ownerId, agentId, adminId, listedByRole, sellerName, sellerPhone`
- Listing content: `title, description, district, block, panchayat, village, khata, plot, category, classType, area, areaVal, areaUnit, price, priceVal, road, facing, image, images, documents`
- Declarations: `disclaimerAccepted, platformRoleAccepted, acceptedAt`
- Moderation: `status, approvalStatus, verificationStatus, verified`
- Timestamps: `createdAt, updatedAt`

Owner/Agent create path currently sends pending values; Admin create path may submit approved status. For non-Admin creates, Rules should require authenticated UID to match trusted owner/agent profile and listing identity, require pending/unverified values, validate every field, and reject extra keys. Admin moderation/verification must be a separate allowlisted update. Admin-only delete.

**Privacy blocker:** Public approved listing reads expose seller name/phone and potentially `documents`. Firestore Rules cannot hide selected fields within a document. If phone or documents are private, move them to a separate non-public document/collection and adjust app reads before production Rules.

## Rental identity and moderation fields

Observed rental payload includes:
`rentalId, image, imageUrls, ownerId, agentId, adminId, listedByRole, type, title, district, location, locality, address, rent, deposit, area, furnishing, parking, availableFrom, description, contactName, contactPhone, status, approvalStatus, verificationStatus, verified, createdAt, updatedAt`

Non-Admin create must be pending/unverified and bound to the authenticated Owner/approved Agent. Admin can publish/moderate via narrowly scoped fields. Admin-only deletion is the conservative policy until rental deletion is separately decided.

## Enquiries

Observed `propertyEnquiries/{id}` create payload:
`customerName, customerPhone, customerEmail, message, propertyDocId, propertyId, propertyTitle, propertyLocation, propertyKhata, propertyPlot, sellerId, sellerName, sellerPhone, status, source, consent, createdAt, updatedAt`

Admin UI updates:
`status` in `new | contacted | deal_done | closed`, `updatedAt`, `updatedBy`.

**Risks:** customer and copied seller contact details are sensitive; public read/update/delete must be denied. Validate required consent, name/phone/email/message limits, status/source fixed on create, and server timestamps. Browser-provided property/seller fields can be forged; consider a trusted backend to fetch listing details and create the enquiry, or store only a property reference plus customer message.

## Queries that Rules must support

- Public properties: `properties.where("status", "==", "approved")`
- Public rentals: `rentals.where("status", "==", "approved")`
- Owner dashboard: `properties.where("ownerId", "==", Auth UID)`, `rentals.where("ownerId", "==", Auth UID)`
- Admin dashboard: broad property/rental/enquiry reads; require Admin authorization and Rules protection.
- Public review query and Agent dashboard queries need their exact collection/query fields checked in the full source before Rules are written.

Rules are not query filters: if a query can return unauthorized documents, Firestore rejects it. Use exact matching query constraints and test all queries.

## Minimum negative tests

- Owner creates profile with another UID, `role:"admin"`, or trusted approval flags → deny.
- Owner self-sets `active:true` when active means Admin-approved → deny.
- Agent changes pending to approved/active or alters UID/role → deny.
- User writes to `admins/{uid}` or creates another Admin → deny.
- Owner/Agent listing create with mismatched identity, approved status, verified flag, or extra fields → deny.
- Owner/Agent updates moderation/identity fields or deletes listing → deny.
- Public reads pending listings, profile docs, enquiries, or private documents → deny.
- Public enquiry read/update/delete, invalid phone/consent/status, oversized message → deny.
- Active Admin moderation/delete with valid status → allow; inactive/non-admin → deny.

## Release gate

This mapping is not production-ready Rules. Exact deployed Rules, complete app payloads and legacy document shapes must be reviewed, then Rules written and tested in Firebase Emulator/staging. Production publication requires explicit owner approval.

**No live Firebase Rules, Firestore records, website, or Vercel deployment were changed.**
