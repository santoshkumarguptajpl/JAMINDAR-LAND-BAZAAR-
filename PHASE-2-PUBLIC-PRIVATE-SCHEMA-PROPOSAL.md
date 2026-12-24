# Phase 2 — Public/Private Property and Rental Schema Proposal

**Status: proposal only. No application code, Firestore Rules, production data, or live Firebase settings were changed.**  
Target branch: `security/agent-firebase-auth-migration`

## Why this change is needed

The current client workflow stores public listing details and sensitive seller/contact/document information in the same Firestore document. A public approved-listing read can expose every field in that document. Firestore Rules authorize documents; they do not selectively hide individual fields from a reader.

## Proposed property model

### `properties/{propertyId}` — public listing projection
Only include fields required for public discovery and display, after owner review:

- `propertyId`, `title`, `description`
- `district`, `block`, `panchayat`, `village`
- `category`, `classType`, `area`, `areaVal`, `areaUnit`, `price`, `priceVal`
- `road`, `roadDetails`, `facing`, `landmark`
- approved public media fields such as `image` and `images` (URLs must be reviewed for private document exposure)
- `status`, `approvalStatus`, public-safe `verificationStatus`, `verified`
- `createdAt`, `updatedAt`

Do not put seller phone, private contact details, identity/document URLs, ownership/agent/admin IDs, or acceptance records in this public document. Exact khata/plot/address visibility should be a product/legal decision, not assumed public by default.

### `propertyPrivate/{propertyId}` — restricted owner/admin data
Potential fields:

- `propertyId`, `sellerId`, `ownerId`, `agentId`, `adminId`
- `sellerName`, `sellerPhone`, `documents`
- `sellerDeclarationAccepted`, `termsAccepted`, `privacyAccepted`, `disclaimerAccepted`, `platformRoleAccepted`, `acceptedAt`
- internal review notes and audit metadata, if required

Access should be limited to the authenticated record owner/authorized seller or agent and active admins, with field/state validation on writes. Avoid granting broad access just because a document contains a matching user ID; trusted ownership and role assignment must be enforced.

## Proposed rental model

### `rentals/{rentalId}` — public rental listing
Only public-safe fields such as:

- `rentalId`, `image`, approved public `imageUrls`
- `type`, `title`, `district`, `location`, `locality`
- public-safe `rent`, `deposit`, `area`, `furnishing`, `parking`, `availableFrom`, `description`
- `status`, `approvalStatus`, public-safe `verificationStatus`, `verified`
- `createdAt`, `updatedAt`

### `rentalPrivate/{rentalId}` — restricted contact and management data
Potential fields:

- `rentalId`, `ownerId`, `agentId`, `adminId`
- `contactName`, `contactPhone`, `address`
- internal approval/audit details

Exact address and contact information should not be publicly readable unless the owner explicitly chooses that publication model.

## Safe migration sequence

1. Confirm the final public-field allowlist and whether seller contact is displayed after user consent.
2. Back up/export existing collections and verify restore access before any data movement.
3. Add new schema and rules in the security branch only; do not change production rules.
4. Add tests for anonymous public reads (safe fields only), owner reads of pending records, agent access limited to assigned records, active-admin moderation, and denied cross-owner reads/writes.
5. Implement a controlled migration script with dry-run, counts, validation, and idempotency; do not run against production without explicit approval and a verified backup.
6. Update client forms and dashboards to write/read the split collections; test preview and emulator end-to-end.
7. Review data migration results and obtain owner approval before any production rollout.

## Required tests before implementation approval

- Anonymous user can read approved public projections but cannot read private collections.
- Anonymous user cannot create/update/delete listings or private records.
- Authenticated owner can read their own pending listing/private record, but cannot read another owner's.
- Agent can access only assigned records and cannot self-assign ownership or admin role.
- Unapproved listing is not exposed publicly.
- Active admin can approve/reject; inactive/non-admin account is denied.
- Public writes cannot inject private fields or set trusted approval/verification state.
- Documents/media URLs do not unintentionally expose private identity records.
- Existing property, rental, enquiry, and review workflows remain compatible after migration.

## Current status and limits

This document is a design proposal only. No Emulator suite was run, no migration script was executed, and no production Firebase Rules or website deployment was changed. Implementing the proposal requires reviewing the current rules and tests, then making small branch-only code changes and running the Emulator suite.
