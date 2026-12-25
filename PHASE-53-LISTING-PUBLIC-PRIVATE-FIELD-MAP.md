# Phase 53 — Listing Public/Private Field Classification Map

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Source reviewed: `index.html` property and rental submission payloads, public/admin/owner queries and the isolated Phase 2 proposal.
This is a source-derived draft field map using names in current client code. It is not a live database inventory and not a migration authorization.

## Property listing fields

| Current field | Initial classification | Public projection guidance |
|---|---|---|
| propertyId | Public identifier | May expose opaque listing ID; do not use as owner identity |
| title, description | Public, reviewed | Sanitize; cap length and remove private notes |
| district, block, panchayat, village | Public location, review exactness | Publish only locality granularity owner approves |
| category, classType | Public | Validate allowed values |
| area, areaVal, areaUnit | Public, reviewed | Confirm no sensitive survey precision issue |
| price, priceVal | Public | Keep display and numeric value consistent |
| road, roadDetails, facing, landmark | Public, reviewed | Landmark/road detail may reveal precise parcel location; limit granularity |
| image, images | Public media URLs | Use reviewed image-only upload policy; no private deed/ID photos |
| status, approvalStatus, verificationStatus, verified | Public status subset | Admin-controlled; prevent client approval/verification spoofing |
| sellerName, sellerPhone | Private contact by default | Contact only via controlled enquiry/contact workflow; do not publish in public doc by default |
| sellerId, ownerId, agentId, adminId, listedByRole | Private authorization metadata | Keep in private record; don't expose UID/role mapping publicly |
| khata, plot | Private/high-risk parcel identifiers by default | Publicly expose only after explicit owner/privacy/legal review; store private copy |
| documents | Private evidence | Never public listing URLs; access via owner/admin restricted flow |
| sellerDeclarationAccepted, termsAccepted, privacyAccepted, disclaimerAccepted, platformRoleAccepted, acceptedAt | Private audit/consent record | Keep in private audit record; do not include in public card |
| createdAt, updatedAt | Public or private based on need | Public listing timestamps can be projected; preserve canonical audit timestamps privately |

## Rental listing fields

| Current field | Initial classification | Public projection guidance |
|---|---|---|
| rentalId | Public identifier | Opaque listing ID |
| type, title, description | Public, reviewed | Sanitize and length-limit |
| district, location, locality | Public, reviewed | Avoid precise address if it identifies residence/parcel |
| rent, deposit, area, furnishing, parking, availableFrom | Public, reviewed | Validate ranges and disclosure consent |
| image, imageUrls | Public media URLs | Same upload policy; exclude identity/deed images |
| status, approvalStatus, verificationStatus, verified | Public status subset | Server/Admin controlled |
| address | Private by default / owner-approved public only | Publish approximate locality; exact address only through controlled enquiry |
| contactName, contactPhone | Private contact by default | Use protected enquiry/contact reveal workflow |
| ownerId, agentId, adminId, listedByRole | Private authorization metadata | Keep private; no client-controlled authorization |
| createdAt, updatedAt | Public or private based on need | Public timestamps may be projected; private audit remains canonical |

## Proposed document split (draft only)
- `properties/{listingId}`: only approved public projection.
- `propertyPrivate/{listingId}`: owner/agent UID, seller contact, khata/plot, document metadata, consent/audit and other restricted fields.
- `rentals/{listingId}`: only approved public rental projection.
- `rentalPrivate/{listingId}`: exact address/contact, owner/agent UID and restricted details.
- Storage/Cloudinary media references: public listing photos and private legal/identity documents must be separate classes with separate access controls.

## Required validation before implementation
1. Confirm public field policy with owner and privacy/legal review.
2. Search every UI read/write/query and admin/agent/owner dashboard dependency.
3. Confirm exact deployed schema and legacy variants via sanitized inventory; this map is source-only.
4. Build a projection function and tests using synthetic fixtures; reject unknown fields.
5. Test public, anonymous, owner, approved agent, pending agent, active admin and inactive admin access.
6. Prepare idempotent migration with counts, error ledger, rollback and backup/restore proof.
7. Do not wire Phase 2 proposal into `firebase.json` until compatibility and complete Rules coverage pass.

## Gate
**Production NO-GO / NOT READY.** Classification is a useful design artifact only; owner policy, actual data inventory, app changes, emulator regression, isolated migration/restore and explicit production authorization remain required.
