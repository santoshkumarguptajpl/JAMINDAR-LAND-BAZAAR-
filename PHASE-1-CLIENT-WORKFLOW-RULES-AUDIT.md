# Phase 1 — Firestore Rules vs Live Client Workflow Audit (Next)

**Branch:** `security/agent-firebase-auth-migration`  
**Method:** Static comparison of current `index.html` write/read calls and `firestore.rules`.  
**Emulator:** Not run. Findings are not a test PASS/FAIL.  
**Production:** No live rules, website, or database changed.

## Confirmed compatibility gaps

### A. Owner and Agent dashboard reads of their pending listings are denied
Client `loadOwnerDashboard()` queries `properties` and `rentals` by `ownerId == current UID`. Public property/rental listeners query approved status, while the Owner dashboard expects pending and approved owner-specific records.

Current rules permit property/rental reads only when `status == 'approved'` or Admin. Thus an Owner cannot read their own pending listings; the Owner dashboard's query is expected to fail. Agent listings are similarly not owner-readable under the current rule.

**Fix needed:** Add a narrowly scoped read permission for the matching authenticated owner/agent UID on their own records, while protecting private seller fields via public/private document split. Query security must be validated with Emulator tests.

### B. Admin-created property records fail the draft create rule
Client `propertyData` sets Admin-created listings to `status: 'approved'`, `approvalStatus: 'approved'`, `verificationStatus: 'admin-approved'`, but also `verified: false`.

Draft `validPropertyCreate()` currently expects `verified == false` and Admin status fields; check indicates the required schema matches, but its required key `sellerId` is always `auth.currentUser.uid`, and Admin posting has `ownerId/agentId == null`. It can pass only if admin doc is active; test it specifically. (No Emulator result yet.)

### C. Admin-created rental records fail draft rental create rule
Client rental form sends Admin-created records with `status: approved`, `approvalStatus: approved`, `verificationStatus: admin-approved`, and `verified: false`. Current `validRentalCreate()` requires `verified == false` and status/role fields; this payload appears aligned, but required-key and active-admin checks need an explicit test.

### D. Admin verification updates may fail or leave schema inconsistent
Client Admin verification functions update `verificationStatus` to `verified`/`unverified`, `verified`, `verifiedAt`, and `updatedAt`. Draft rules allow Admin updates broadly, so these writes are permitted for an active Admin, but property/rental create validation uses a different verificationStatus vocabulary (`admin-approved` or `pending-admin-review`). Document and normalize the intended status enum before rollout.

### E. Rental create/update schema requires test coverage
The rental form writes the exact visible fields `rentalId,image,imageUrls,ownerId,agentId,adminId,listedByRole,type,title,district,location,locality,address,rent,deposit,area,furnishing,parking,availableFrom,description,contactName,contactPhone,status,approvalStatus,verificationStatus,verified,createdAt,updatedAt`. Rules enforce exact keys, so any extra or missing field causes rejection. Verify each Owner, approved Agent, and Admin path.

### F. Public listing privacy is a blocking architectural concern
Approved property and rental documents are read as whole documents. Firestore Rules cannot redact individual fields. Separate public listing fields from seller phone, IDs, contact details, and document URLs before permitting public reads.

## Recommended next sequence
1. Create a public listing/private contact schema proposal and migration map.
2. Update rules and unit tests for Owner/Agent self-read, admin create/moderation, and exact rental payload.
3. Run the Firestore Emulator suite and report actual results.
4. Only after review and explicit approval, plan production migration and publish.

