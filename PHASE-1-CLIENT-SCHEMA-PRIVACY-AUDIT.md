# Firestore Phase 1 — Client Schema / Privacy Audit

**Scope:** `security/agent-firebase-auth-migration` branch only  
**Status:** Static review; Firebase Emulator tests have not been executed.  
**Production:** No production Firestore Rules or live site changes were made.

## Findings

### 1. Public approved-property reads expose the entire document
Current rule:
```
match /properties/{propertyId} {
  allow read: if resource.data.status == 'approved' || activeAdmin();
}
```
Firestore Rules authorize document-level reads; they cannot hide selected fields from a returned document. The current property payload includes seller contact details (`sellerName`, `sellerPhone`, `sellerId`), and may also include `documents` or other non-public metadata. Therefore any approved listing document can expose all these fields to every public reader.

**Risk:** Seller phone numbers, identifiers, or uploaded document links may be publicly accessible if stored in the same approved document.

**Recommended fix:** Split listing data into public listing documents (only approved display fields) and private seller/contact/document records. Expose private records only to the owner/agent who owns them and trusted Admin. Do not rely on front-end hiding.

### 2. Property/rental creation rules are strict and intentionally block legacy workflows
The rules require exact keys and a pending/inactive ownership state for Owner/Agent listings. Property and rental updates are Admin-only for now. Existing forms or dashboards that send extra fields, use alternate status names, or allow sellers to edit listings after submission may fail.

**Action before enabling:** Compare all actual create/edit payloads and queries to the rules, then test each workflow in Emulator.

### 3. Public enquiry writes require a precise payload
The current `index.html` enquiry form submits the fields expected by `validEnquiry()`, including `source: 'property_detail'`, consent, and server timestamps. Static comparison suggests this path is aligned, but Emulator testing is still required.

### 4. Review form aligns with pending-only moderation
The current review form creates `siteReviews` with a pending status and server timestamp. The rules require pending status and a valid rating/comment/language. Approved public review reads remain restricted to approved documents.

### 5. Agent auth page is a separate migration path
`agent-auth-v2.html` and `admin-auth-v2.html` are preview migration flows. Legacy `agent.html` / `admin.html` should not be considered secure merely because the new pages exist. Do not route production users to the V2 pages until the complete auth/profile/authorization flow is tested and deployed intentionally.

## Required test gates before production

- Run `npm run test:rules` against the configured Firestore Emulator.
- Verify unauthenticated, pending, approved Owner, approved Agent, inactive Admin, and active Admin scenarios.
- Test property/rental listing, moderation, edits, deletes, enquiries, reviews, and dashboard queries.
- Split public/private property data before allowing public reads of approved listings.
- Review Cloudinary upload access and uploaded document URL exposure.
- Confirm Firebase Auth email-verification claims and account/profile status are checked consistently.

## Current status

Static audit only. No test PASS claim. No Firestore Rules publication. No production deployment.
