# Phase 1 — Unified Firestore Security Rules Blueprint (Review Draft)

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Status:** Consolidated policy blueprint, NOT a production Rules replacement. No Firebase Console or live data changed.

## Purpose

Consolidate findings from the Owner, Agent, Admin, Property, Rental, Enquiry, Review, and Emulator-test audits into one security policy before writing a schema-exact Rules file.

## Confirmed requirements

- Only a trusted, active Admin can delete property listings.
- Owner/Agent cannot delete property listings.
- Admin status is determined from trusted Firebase-side authorization, not browser state, localStorage, or client-submitted role fields.
- Public reads should only return approved listings/reviews.
- Enquiries contain customer contact details: public create may be allowed with strict validation, but public read/list/update/delete must be denied.
- Owner/Agent listing writes must bind to authenticated UID and a trusted profile, use allowlists, and force new listings into pending/unverified state.
- Owner/Agent cannot change moderation, verification, role, or ownership fields.
- Admin moderation writes should be restricted to exact fields and valid status values.
- Publicly readable Firestore documents must not contain private seller phone/email, private legal documents, internal notes, or sensitive verification metadata unless that disclosure is intentional.

## Authorization helper concept

Use a trusted Admin document at `admins/{uid}`, provisioned only out-of-band by a trusted operator. A helper may check signed-in UID and active Admin state. Never permit users to create or update their own Admin record.

```rules
function signedIn() {
  return request.auth != null;
}

function isAdmin() {
  return signedIn()
    && exists(/databases/$(database)/documents/admins/$(request.auth.uid))
    && get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.active == true;
}

function isSelf(uid) {
  return signedIn() && request.auth.uid == uid;
}
```

This helper is illustrative only. Test Firestore Rules syntax and access-call limits in Emulator before use.

## Collection policy matrix

| Collection | Public | Owner / Agent | Active Admin |
|---|---|---|---|
| `admins/{uid}` | Deny | Cannot self-provision or self-promote | Trusted provisioning only; review admin read policy |
| `users/{uid}` | Deny private profile | Own safe profile fields only | Read/manage per verified schema |
| `owners/{uid}` | Deny | Self registration; safe profile fields only | Approve/manage |
| `agents/{uid}` | Deny | Self registration; no self-activation or role escalation | Approve/activate/manage |
| `properties/{id}` | Approved public-safe docs only | Create pending; edit own allowlisted fields; no delete | Moderate, verify, delete |
| `rentals/{id}` | Approved public-safe docs only | Create pending; edit own allowlisted fields; no delete (conservative pending policy) | Moderate/manage/delete |
| `propertyEnquiries/{id}` | Strict create only; no read/update/delete | No access unless a separately defined assignment policy | Read and status-update; delete policy to be explicitly set |
| `siteReviews/{id}` | Approved only | Validated pending create | Moderate |

## Known app schema and blockers

### Properties
Observed fields include property identifiers, seller/owner/agent/admin IDs, listing role, seller name/phone, title/description, location, khata/plot, category/class, area/price, road/facing, images, documents, consent fields, and moderation/verification fields. Public approved docs currently contain contact fields. Need exact full payload and edit workflow before allowlists.

### Rentals
Observed fields include rentalId, images, owner/agent/admin IDs, role, type/title, district/location/locality/address, rent/deposit, area/furnishing/parking/available date, description, contact name/phone, status/approval/verification fields and timestamps. Rental delete policy is not separately confirmed; Admin-only delete is a conservative proposal pending owner confirmation.

### Enquiries
Observed public create fields include customer name/phone/email/message, property reference/title/location/khata/plot, copied seller contact fields, status/source/consent, and timestamps. Admin updates status among `new`, `contacted`, `deal_done`, `closed`, plus updatedAt/updatedBy. Rules cannot verify client-copied property/seller details against source documents reliably; trusted backend creation or minimized payload is safer.

### Reviews
Observed review creation sets name, rating, comment, pending status, createdAt and language. Exact field/type/length constraints from the prior review audit should be carried forward and tested.

## Required implementation sequence

1. Export and preserve the complete currently deployed Rules from Firebase Console.
2. Confirm exact collection schemas, including all current create/update payloads and legacy data variants.
3. Decide public contact privacy: split public listing data from private seller/contact/documents if needed.
4. Decide rental deletion and enquiry retention/assignment policy.
5. Write schema-exact Rules with deny-by-default behavior and per-collection allowlists.
6. Add Firebase Emulator tests for visitor, owner A/B, active/inactive/pending agent, normal user, active/inactive Admin, malformed payloads, role escalation, status escalation, cross-user reads/writes, and Admin-only delete.
7. Test exact public queries; Rules are not filters.
8. Test registration, verification, listing create/edit, approval, verification badge, enquiry creation/Admin status update, rental create/approval, and review moderation end-to-end in staging.
9. Obtain explicit owner approval before publishing production Rules or deploying portal changes.

## Release decision

**Not ready for production.** A final copy-paste Rules file is blocked until the deployed Rules and complete schema are supplied/verified and Emulator tests pass. This blueprint intentionally avoids granting broad writes or making assumptions that could expose customer/seller data.

**No production Firebase Rules, Firestore records, website, or Vercel deployment were changed.**
