# Proposed Firestore Security Rules — Admin-only Listing Delete

**Branch:** `feature/secure-auth-phase-1`  
**Status:** Proposed draft for review only — NOT deployed to Firebase.  
**Policy confirmed by project owner:** Only an active Admin may delete property listings. Owner and Agent cannot delete listings.

## Important safety note

This draft is not a drop-in production replacement. The complete deployed Rules source and exact Firestore document schemas are not yet verified. Do not paste/publish this file in Firebase Console until the collection fields and app queries are reconciled and the Rules are tested in Firebase Emulator or staging.

Firestore Rules are document-level access controls, not field-level filtering. Publicly readable approved listing documents must not contain private phone/email, identity documents, private notes, or sensitive verification links.

## Intended policy

- Active Admin is authenticated and has `admins/{uid}.active == true`.
- Admin records are provisioned only through a trusted Firebase Console/Admin SDK process; users cannot self-create or self-promote.
- Owner/Agent listing delete is denied; Admin-only delete applies to both `properties` and `rentals` unless the product owner later defines a different rental policy.
- Owner/Agent create must bind the listing's seller identity to their Auth UID and force moderation fields to a pending/unverified state.
- Owner/Agent updates must be restricted to a confirmed allowlist of editable fields, preserve seller identity and moderation fields, and validate field types/ranges.
- Pending/inactive agents cannot submit or edit listings unless the final product policy explicitly permits a narrowly scoped pending submission flow.
- Public reads are limited to approved listings and must align with app query filters.
- Enquiries contain customer contact data: no public reads; Admin-only reads; strict validated create; no client update/delete except Admin.
- User self-update must not modify role, active, admin, verification, account status, or other trusted fields. Self-delete is denied unless a separately reviewed account-deletion flow exists.
- Reviews are submitted pending, public reads only approved reviews, and moderation is Admin-only.

## Helper pattern

```rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() {
      return request.auth != null;
    }

    function isAdmin() {
      return signedIn()
        && exists(/databases/$(database)/documents/admins/$(request.auth.uid))
        && get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.active == true;
    }

    function isSelf(userId) {
      return signedIn() && request.auth.uid == userId;
    }

    // Keep admin documents out of user-controlled registration/update flows.
    match /admins/{adminId} {
      allow read: if isAdmin() || isSelf(adminId);
      allow create, update, delete: if false;
    }
  }
}
```

This helper pattern is intentionally incomplete: it does not grant access to app collections. Additional matches must be added only after exact schema and query review. The initial Admin must be provisioned out-of-band by a trusted operator.

## Required collection-specific work before final Rules

| Collection | Final rule requirements |
|---|---|
| `users/{uid}` | Self/admin read; safe profile allowlist; immutable UID and trusted role/status; no unrestricted self-update/delete |
| `owners/{uid}` | Self registration with exact allowed keys; fixed role and UID; Admin moderation/deletion |
| `agents/{uid}` | Exact registration keys; UID-bound; pending/inactive defaults; Admin-only activation and sensitive edits |
| `properties/{id}` | Public approved read; seller/admin read as needed; validated create; seller edit allowlist; Admin moderation; **Admin-only delete** |
| `rentals/{id}` | Separate, correctly scoped match; approved public read; validated create/edit; Admin moderation; **Admin-only delete** |
| `propertyEnquiries/{id}` | Strict public create; Admin-only read; no public read; Admin-only update/delete |
| `siteReviews/{id}` | Validated pending create; approved public read; Admin moderation |

## Test matrix before publication

- Visitor: can read only approved public listing/review data; cannot read owner/agent profiles or enquiries.
- Owner: can create a valid pending listing, edit only permitted fields on own listing, cannot change seller identity/moderation fields, cannot delete.
- Approved Agent: only assigned/own permitted records; cannot access all owners or enquiries; cannot delete listing.
- Pending/Inactive Agent: denied privileged listing writes and moderation.
- Active Admin: can moderate and delete listings, manage enquiries and reviews.
- Non-admin user: cannot create/update/delete admin records or self-promote.
- Invalid/extra fields, wrong UID, altered approval flags, private data reads, and unauthenticated writes: denied.

## Next step

Obtain the complete raw Rules from Firebase Console and confirm the exact document fields for each collection. Then prepare a schema-matched Rules file and run emulator tests. Back up deployed Rules and request explicit owner approval before production publication.

**No Firebase Console Rules, Firestore records, website, or deployment were changed by this document.**
