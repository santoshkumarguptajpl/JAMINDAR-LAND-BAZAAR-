# Phase 1 — Firestore Listing Workflow & Schema Security Audit

## Audit status
Repository files reviewed on branch `feature/secure-auth-phase-1`:
- `index.html` — main Firebase Auth + Firestore marketplace
- `agent.html` — legacy localStorage-only agent portal
- `admin.html` — legacy localStorage-only admin page

This is a source-code review, not a live Firebase Rules test. The production Rules were not inspected or changed.

## Findings

### Main `index.html` property document shape
The listing submit flow writes `properties/{customId}` with fields including:
- Identity/role: `propertyId`, `sellerId`, `ownerId`, `agentId`, `adminId`, `listedByRole`
- Seller PII: `sellerName`, `sellerPhone`
- Listing content: `title`, `description`, `district`, `block`, `panchayat`, `village`, `khata`, `plot`, `category`, `classType`, `area`, `areaVal`, `areaUnit`, `price`, `priceVal`, `road`, `roadDetails`, `facing`, `landmark`
- Media: `image`, `images`, `documents`
- Consent: `sellerDeclarationAccepted`, `termsAccepted`, `privacyAccepted`, `disclaimerAccepted`, `platformRoleAccepted`, `acceptedAt`
- Moderation: `status`, `approvalStatus`, `verificationStatus`, `verified`
- Timestamps: `createdAt`, `updatedAt`

The code sets `sellerId = auth.currentUser.uid`, and sets `ownerId` or `agentId` based on `postingRole`. Non-Admin submissions are marked pending; Admin submissions are marked approved. Client-side values alone are not trustworthy and must be validated by Rules or trusted backend.

### Critical ownership and role risks
- A create rule must require `sellerId == request.auth.uid`.
- For owner posting, require `listedByRole == 'owner'`, `ownerId == request.auth.uid`, and `agentId == null`.
- For agent posting, require `listedByRole == 'agent'`, `agentId == request.auth.uid`, and `ownerId == null`; also require an Admin-approved agent profile.
- For Admin posting, do not trust `listedByRole == 'admin'` or `adminId` supplied by the client. Require the trusted `admins/{uid}.active == true` check.
- Non-Admin must not set `status`, `approvalStatus`, `verificationStatus`, or `verified` to approved/verified. Rules should force pending values on create and prevent status changes on update.
- Updates must preserve `sellerId`, `ownerId`, `agentId`, `listedByRole`, `adminId`, and `createdAt`; permit only approved content fields and set `updatedAt == request.time`.
- Only Admin may delete a property, as previously agreed.

### Public read / privacy issue
The main public listener queries:
`properties.where("status", "==", "approved")`
and normalizes public records containing seller name/phone and documents/media. Firestore Rules cannot conceal individual fields inside a document allowed to public read. If seller phone, email, identity documents, or sensitive files are stored in the same approved public document, those fields are exposed to every reader of that document.

Recommended data separation before public rollout:
- Public `properties/{id}`: approved marketing/listing fields only; no private seller phone/email or ID documents.
- Private `propertyPrivate/{id}` or `sellerContacts/{id}`: contact/PII fields, readable only by Admin and the relevant seller/authorized workflow.
- Store document verification files in a restricted location; public documents should contain only safe status/metadata, not private file URLs.

### Query behavior
- Public client query explicitly filters `status == approved`; retain this so Firestore Rules can authorize the query.
- Admin listener reads the full `properties` collection and must be protected by trusted Admin Rules.
- Rules are not filters; a broad public query cannot be made safe by expecting Rules to silently remove pending records.

### Agent registration
The main Firebase flow creates `agents/{uid}` with:
`uid, name, email, phone, role:'agent', active:false, status:'pending', emailVerified:false, createdAt, updatedAt`.
Email verification is initiated with Firebase Auth; profile `emailVerified` is a client-written snapshot and should not be treated as authoritative. Rules should only permit pending self-registration and Admin-only activation/approval. Stronger design: check Firebase Auth `request.auth.token.email_verified` where supported, and have trusted Admin/backend set approval fields.

### Enquiries
Main `index.html` creates `propertyEnquiries` documents containing:
`customerName, customerPhone, customerEmail, message, propertyDocId, propertyId, propertyTitle, propertyLocation, propertyKhata, propertyPlot, sellerId, sellerName, sellerPhone, status, source, consent, createdAt, updatedAt`.
The prior draft's required `propertyId` field is compatible, but its allowed key list omitted `propertyDocId` and `updatedAt`; it would reject the current main-site submission. The new Rules must match exact fields, validate lengths/types, require `status == 'new'`, `consent == true`, and `createdAt == request.time`, while allowing only Admin to read/update/delete enquiry records.

### Legacy portals
- `agent.html` uses localStorage for registration, login, and profile; it stores the agent password in browser localStorage. It is not a secure authentication system and must not grant Firestore privileges.
- `admin.html` reads and changes `jlb_saved_properties` in localStorage, not Firestore. It does not authenticate Admin users and must not be used as a trusted moderation console.
- The secure Firebase workflow is in the main `index.html`; legacy portals need migration or removal from privileged actions.

## Recommended next implementation
1. Confirm the final public/private listing data model and remove sensitive seller fields from public documents.
2. Write emulator-tested create/update Rules with strict ownership, role, status, field allowlists, and Admin approval checks.
3. Reconcile enquiry Rules to the current exact payload.
4. Migrate legacy Agent/Admin pages to Firebase Auth + protected Firestore workflows, or disable their privileged actions.
5. Keep production Rules unchanged until tests pass and a rollback copy exists.

## Release warning
This audit does not declare the current Firestore Rules safe or deployed. It identifies the exact schema and compatibility gaps to close before a production Rules release.
