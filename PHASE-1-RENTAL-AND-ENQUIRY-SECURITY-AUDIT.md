# Phase 1 — Rental Listing & Buyer Enquiry Workflow Security Audit

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Source reviewed:** `index.html`  
**Status:** Audit only; no live website, Firebase Rules, or production data changed.

## Rental collection: observed write schema

The rental submission function writes to `rentals/{rentalId}` and includes:

`rentalId, image, imageUrls, ownerId, agentId, adminId, listedByRole, type, title, district, location, locality, address, rent, deposit, area, furnishing, parking, availableFrom, description, contactName, contactPhone, status, approvalStatus, verificationStatus, verified, createdAt, updatedAt`

The client:
- Requires Firebase Auth and email verification.
- Checks Owner profile active status or Agent profile active + approved status.
- Checks Admin through `requireActiveAdmin()`.
- Sets Owner/Agent records to pending; Admin-created records to approved.
- Writes selected role and identity fields from client code.
- Publicly queries `rentals.where("status","==","approved")`.

## Rental security findings

1. **Client-supplied identity/role is not trusted.** Rules must verify Owner/Agent identity against authenticated UID and trusted profile records. Reject self-assigned Admin role.
2. **Initial status must be enforced by Rules.** Owner/Agent must not create an approved or verified rental even if they alter the browser payload. Admin approval is privileged.
3. **Rental contact data is public in the same record.** Approved rental docs include `contactName` and `contactPhone`; all document fields are exposed to public readers. If contact privacy is desired, separate public rental metadata from private contact data.
4. **Admin-created records need exact policy.** If direct Admin posting is supported, Rules must validate active Admin status and the allowed fields/status; otherwise move this workflow to trusted backend.
5. **Rental update/delete schema remains unconfirmed.** Do not allow Owner/Agent delete by assumption. Property deletion policy is Admin-only; confirm whether the same policy applies to rentals. Safer provisional approach is Admin-only delete.
6. **Validate numeric and bounded fields.** `rent` and `deposit` must be non-negative numbers; strings, title, description, location, phone, images and imageUrls need type/length/count validation.

## Buyer enquiry: observed schema

Public enquiry submission writes to `propertyEnquiries` with:

`customerName, customerPhone, customerEmail, message, propertyDocId, propertyId, propertyTitle, propertyLocation, propertyKhata, propertyPlot, sellerId, sellerName, sellerPhone, status, source, consent, createdAt, updatedAt`

- Name max 70 characters, phone is 10 digits, email max 120, message max 700.
- Consent is required by the form.
- Client sets `status: "new"`, `source: "property_detail"`, `consent: true`.
- Admin loads up to 150 enquiries, ordered by `createdAt` (fallback query without order).
- Active Admin updates status to `new | contacted | deal_done | closed`, `updatedAt`, and `updatedBy`.

## Enquiry security findings

1. **Private by default.** Public must not read, list, update, or delete enquiry documents. Admin read requires active Admin authorization.
2. **Public create must be tightly validated.** Enforce exact allowed keys, valid types, bounded lengths, 10-digit phone, valid status/source/consent, and server timestamp. Do not accept client-supplied `updatedBy`.
3. **Property/seller details are client-copied.** Rules cannot reliably prove the copied title/phone fields match the source property. Prefer a trusted backend that looks up property details and constructs the enquiry, or minimize copied fields.
4. **Admin update must be allowlisted.** Only status, updatedAt, updatedBy should change; status must be one of the four known values and updatedBy must equal authenticated Admin UID.
5. **Data retention and access policy needed.** Define who can access customer contact information, how long enquiries are retained, and whether seller/agent can see only enquiries assigned to them.

## Recommended conservative policy

- Public: read only approved public listing/rental records that contain no private fields; create a validated enquiry; no enquiry read/update/delete.
- Owner/approved Agent: create pending listing with UID-based ownership and exact allowlist; edit only permitted own listing fields; no listing delete; no moderation/verification changes.
- Active Admin: read private moderation/enquiry data; approve/reject/verify; update enquiry status; delete property listings as previously confirmed.
- All other actions: deny.

This is a policy recommendation, not a final copy-paste Rules file. Rental delete rights and the full rental edit workflow require owner confirmation/source review.

## Next steps

- [ ] Confirm whether rental delete is Admin-only too.
- [ ] Inspect exact rental edit and any enquiry reassignment workflows.
- [ ] Confirm public rental contact display is intentional.
- [ ] Confirm private seller/property documents policy.
- [ ] Draft Rules against exact schemas and run Emulator allow/deny tests.
- [ ] Obtain explicit approval before production deployment.

**No production Rules or site code were modified.**
