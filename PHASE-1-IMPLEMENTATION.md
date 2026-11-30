# JAMINDAR LAND BAZAAR — Phase 1 Implementation Plan

## Selected scope
- Overall product: all planned marketplace features.
- Immediate priority: Phase 1 — Digital Land Verification, Admin Dashboard, Buyer Dashboard, Seller Dashboard, and Authorized Agent Dashboard.
- Coverage target: all 24 districts of Jharkhand.
- Existing application: static HTML/CSS/JavaScript with Firebase Authentication and Cloud Firestore initialization in index.html. Existing admin.html and agent.html still use localStorage for important records. Do not treat localStorage as a secure shared database or authentication system.

## Non-negotiable business rules
1. Creating and publishing a property listing is free.
2. No listing fee is charged to buyers or sellers.
3. Agent commission is recorded only after a deal is marked completed and supporting evidence is reviewed.
4. The previously discussed 1% buyer + 1% seller service-fee model must be disclosed and accepted before it is applied; no fee is collected at listing time.
5. Only an authorized admin may change verification status or issue a platform verification badge.
6. Platform verification is not a government title certificate, legal opinion, or guarantee of ownership. UI must explain the scope and date of checks.

## Phase 1 modules

### A. Admin
- Summary counts: pending properties, document-review queue, field-verification queue, approved/live, rejected, pending agent applications.
- Property review with document preview/download, reviewer notes, rejection reason, audit history.
- Separate document status and property publication status.
- Approve/reject agent applications; suspend/reactivate accounts.
- Record every privileged action with actor UID and timestamp.

### B. Seller
- Profile and contact details.
- Create/edit free property listing.
- Upload property photos and supporting documents.
- View listing status and admin feedback.
- View buyer enquiries and site-visit requests.
- Withdraw/archive own listing.

### C. Buyer
- Profile.
- Saved properties and property comparison.
- Enquiry and site-visit request history.
- Status notifications.
- Buyers must not see private seller documents or internal admin notes.

### D. Authorized Agent
- Registration/application and profile.
- Admin approval required before agent tools are enabled.
- Agent ID and assigned operating district/block.
- Submit property/field-inspection reports with photos, GPS coordinates (only when user permits), date, and notes.
- Track assigned leads and completed deals.
- Commission ledger; payable only after an admin-confirmed completed deal.

### E. Digital verification workflow
- Status flow: draft -> submitted -> under_review -> field_verification (if required) -> verified or rejected.
- Document checklist: deed/sale deed, khatiyan, Register-II, latest rent/lagan receipt, plot/khata details, seller identity/authority proof, and any additional records required for the case.
- Capture document type, upload time, uploader UID, review status, reviewer UID, review time, and remarks.
- Never show a verified badge merely because a file was uploaded.
- For CNT/tribal or restricted land, flag for specialist legal review; do not imply transferability from a simple checkbox.

## Suggested Firebase data model
- users/{uid}: role, displayName, phone, email, accountStatus, createdAt, updatedAt.
- properties/{propertyId}: sellerUid, assignedAgentUid, title, category, landClass, district, block, panchayat, village, mauza, khataNo, plotNo, areaValue, areaUnit, askingPrice, description, listingStatus, verificationStatus, createdAt, updatedAt.
- properties/{propertyId}/documents/{documentId}: storagePath, documentType, uploadedBy, uploadedAt, reviewStatus, reviewedBy, reviewedAt, reviewerNote.
- properties/{propertyId}/verificationEvents/{eventId}: action, previousStatus, newStatus, actorUid, note, createdAt.
- agentApplications/{uid}: profile, operatingDistricts, applicationStatus, reviewedBy, reviewedAt.
- enquiries/{enquiryId}: propertyId, buyerUid, sellerUid, message, status, createdAt.
- siteVisits/{visitId}: propertyId, requestedBy, sellerUid, proposedAt, status, createdAt.
- deals/{dealId}: propertyId, buyerUid, sellerUid, agentUid, dealStatus, completionEvidencePath, completedAt, adminConfirmedAt.
- commissionLedger/{entryId}: dealId, agentUid, basisAmount, rate, amount, status, createdAt, approvedBy.
- auditLogs/{logId}: actorUid, action, targetType, targetId, metadata, createdAt.

## Security requirements before production
- Use Firebase Authentication; never store passwords in Firestore/localStorage.
- Enforce role-based access in Firestore and Storage Security Rules, not only by hiding UI buttons.
- Seller can read/write only their own draft/listing data; buyer cannot read private documents; agent access is limited to assigned/authorized records; only admin can approve, reject, verify, assign roles, or confirm deal completion.
- Store uploaded documents in private Firebase Storage paths. Do not publish document download URLs in public listing data.
- Admin role must be provisioned through a trusted, owner-controlled process; never allow public signup to self-assign admin.
- Enable App Check where practical, validate file type/size, and retain audit logs.
- Do not deploy rules until the current Firebase project, existing rules, and required flows have been reviewed and tested in the Firebase Emulator.

## Implementation sequence
1. Confirm the active Firebase project and inspect current Firestore/Storage rules.
2. Define and test the role/ownership data model and security rules.
3. Replace localStorage-backed admin property review and agent credentials with Firebase Auth + Firestore.
4. Implement Seller and Buyer dashboards against the shared Firestore data.
5. Add private document uploads and verification audit trail.
6. Test cross-account access, unauthorized role escalation, document privacy, and mobile layouts.
7. Deploy only after emulator/security tests pass.

## Current repository observations (2026-11-30)
- Main working repository appears to be santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR- (note the trailing hyphen); it contains the larger current site.
- index.html initializes Firebase Authentication and Firestore.
- admin.html currently reads jlb_saved_properties from localStorage and changes status locally.
- agent.html currently stores agent profiles and plaintext passwords in localStorage. This must be replaced before production use.
- Do not overwrite the main homepage or existing AI assistant while implementing Phase 1.