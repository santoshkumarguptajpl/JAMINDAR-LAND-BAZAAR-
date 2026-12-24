# Firestore Schema & Client-Workflow Recon — Phase 1 Next Step

**Branch:** `feature/secure-auth-phase-1`  
**Status:** Source review notes only. Not deployed. No Firebase Rules or database records changed.

## What was inspected

- `index.html` on this branch (main Firebase-backed site)
- `admin.html` and `agent.html` legacy standalone dashboards

## Confirmed from main site source

### Public properties
- Public listener queries `properties` with `where("status","==","approved")`.
- Admin listener reads the full `properties` collection after the site’s admin authorization flow.
- Property normalization references fields such as `title`, `district`, `block`, `khata`, `plot`, `desc`, `area`, `priceVal`, `category`, `classType`, `sellerName`, `sellerPhone`, `images`, `documents`, `status`, `verificationStatus`, `verified`, `createdAt`, and `updatedAt`.
- Property cards/detail display seller contact information. Because Firestore rules grant document-level reads, private contact or sensitive document fields must not be stored in documents readable by the public unless the owner intentionally accepts that exposure.
- Admin moderation includes approval/rejection/verification controls and a delete action in the main site. Backend Rules must independently enforce admin authorization; hiding buttons is not security.

### Reviews
- Main site creates `siteReviews` with `name`, `rating`, `comment`, `status: "pending"`, `createdAt: serverTimestamp()`, and `language`.
- Public query filters `status == "approved"` and limits results.
- Review moderation should be Admin-only; public create should validate exact keys, types, limits, allowed language, pending status, and server timestamp.

### Enquiries
- Main site contains a property enquiry form collecting name, 10-digit phone, optional email, optional message, and consent.
- Enquiry records contain personal contact data. The final Rules must not allow public reads; Admin-only read is the safer baseline. Create must be limited to a strict key/type/length allowlist and consent must be true. Public updates/deletes must be denied.

## Important source inconsistencies / legacy pages

- `admin.html` uses `localStorage` to load and moderate `jlb_saved_properties`; it is not a secure Firebase admin console. Do not treat it as authoritative or as evidence that server-side permissions are enforced.
- `agent.html` uses `localStorage` for agent registration/login and stores a password in client-side data. This is insecure legacy behavior; it must not be used as a real authentication system. Use Firebase Authentication and server-side/Rules-backed role checks instead.
- A client UI or localStorage role is never a security boundary. Every privileged Firestore operation must be enforced by Rules or a trusted backend.

## Policy confirmed by owner

- **Only Admin may delete property listings.**
- Owner and Agent must not delete properties.
- This proposal applies the same Admin-only deletion baseline to rentals pending confirmation from full app schema; do not assume this is production-ready.

## Why a final full Rules file is still blocked

The source review helps identify fields and queries, but does not establish:
- the complete exact write payloads for every collection and role,
- the entire currently deployed Firestore Rules,
- all agent assignment and owner-profile access patterns,
- whether `documents` contains private verification material,
- exact rental and enquiry document keys across all code paths.

A guessed broad Rules file risks accidentally exposing data or breaking legitimate app workflows. Next, collect the complete deployed Rules and inspect every Firestore write/query, then author a schema-matched replacement.

## Recommended test roles

Visitor (signed out), owner, approved agent, pending agent, inactive admin, active admin. Test both allowed and denied reads/writes, identity changes, moderation field tampering, admin self-promotion, enquiry privacy, and Admin-only deletion.

**No live Firebase Rules, Firestore data, website, or Vercel deployment was changed.**
