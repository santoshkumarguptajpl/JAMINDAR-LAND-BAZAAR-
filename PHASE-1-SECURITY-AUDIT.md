# Phase 1 Security Audit — JAMINDAR LAND BAZAAR

Audit date: 2026-12-01
Repository: `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`

## Scope inspected
- `index.html`
- `admin.html`
- `agent.html`
- Existing Phase 1 implementation plan

This is a source-code review only. No Firebase rules, Cloudinary settings, production data, or deployed site settings were changed.

## Confirmed findings

### 1. Main application uses Cloudinary for property images
The main `index.html` defines:
- Cloud name: configured in client-side code
- Upload preset: `sanvi_store_upload`
- Upload endpoint: Cloudinary unsigned image-upload API
- Property image folder pattern: `jamindar_land_bazaar/properties/{propertyId}`

The actual Cloudinary account settings were not accessible during this repository review. The preset's mode, allowed formats, file-size limits, and access restrictions must be checked in the Cloudinary dashboard before relying on them.

### 2. Agent page uses browser localStorage for credentials
The current `agent.html` stores agent records in `jlb_agents_db`, including a plaintext `password` field, and stores the current agent in `current_jlb_agent`.

Risk: browser-local data is not a secure authentication or authorization system. A user can inspect or modify it. This page must be migrated to Firebase Authentication and Firestore role/status checks before production use.

### 3. Admin page uses browser localStorage for property moderation
The current `admin.html` reads `jlb_saved_properties` and changes statuses in localStorage via `updateLocalStatus`.

Risk: these changes are local to one browser and do not reliably moderate the shared Firestore property records. Admin moderation must be performed against Firestore and protected by server-enforced Firestore Security Rules.

### 4. Main application has Firestore-backed property flows
The main `index.html` reads approved properties from the Firestore `properties` collection and checks active admin, owner, and agent records in the application flow. Rental listings use a separate `rentals` collection.

Important: client-side checks are not sufficient on their own. Firestore rules must enforce who can read, create, update, approve, verify, and delete each record.

## Recommended implementation order

1. Preserve a backup and test against a non-production Firebase project or Emulator.
2. Review the complete current Firestore rules and the actual Firebase data model.
3. Migrate the agent page to Firebase Authentication; remove all plaintext password storage.
4. Replace the admin page's localStorage moderation with authenticated Firestore reads and writes.
5. Enforce role, ownership, assignment, and admin-only verification in Firestore rules.
6. Audit Cloudinary preset restrictions; limit image formats, size, and upload scope. Do not upload private land-ownership documents to a public image preset.
7. Add private document storage only after selecting a storage service with access-controlled delivery and tested permissions.

## Data and verification safeguards

- Keep public listing photos separate from private identity and land-title documents.
- Keep listing status separate from verification status.
- Only authorized admins may mark a listing verified or rejected.
- A platform review badge must not be described as a government title guarantee.
- CNT/restricted land cases require specialist legal review; a form checkbox is not proof of transferability.
- Log reviewer identity, timestamp, status transition, and reviewer notes.

## Not changed in this audit
- No production Firestore or Storage rules were edited or published.
- No Cloudinary preset or account setting was changed.
- No website HTML or JavaScript behavior was changed.
- No live user, property, or agent data was modified.

## Next required validation
Before implementing code migrations, compare the complete deployed Firestore rules with the exact collections and fields used by `index.html`. Then test the rules and authentication flows using Firebase Emulator or a separate test project.
