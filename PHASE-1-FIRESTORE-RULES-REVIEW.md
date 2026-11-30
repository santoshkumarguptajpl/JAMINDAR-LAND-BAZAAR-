# Phase 1 Firestore Rules Review — Screenshot-Based Findings

Review date: 2026-12-01
Source: Three user-provided screenshots of Firebase Console > Firestore > Rules.
Coverage: visible portions of lines 1–167. Some expressions wrap across screen lines; findings below are limited to what is legible.

## Visible security structure

- Rules version is `2`.
- Helper `signedIn()` checks that `request.auth != null`.
- Helper `isOwner(userId)` compares the authenticated UID to the supplied user ID.
- Helper `isAdmin()` checks that `admins/{request.auth.uid}` exists and has `active == true`.
- Helper `isPendingProperty(data)` requires pending status/approval fields and unverified state.
- Helper `approvalFieldsUnchanged()` compares status, approval status, verification status, and verified fields between existing and proposed property data.
- Explicit matches are visible for `admins/{userId}`, `owners/{ownerId}`, `agents/{agentId}`, `users/{userId}`, `properties/{propertyId}`, `rentals/{rentalId}`, and `siteReviews/{reviewId}`.

## Findings supported by the screenshots

### A. Admin provisioning is intentionally external
The `isAdmin()` helper depends on an already-existing active admin document. The `admins/{userId}` match permits creation only when `isAdmin()` is true. Therefore a first admin cannot bootstrap their own record through this client rule. This is a useful anti-self-promotion property, but it means the first admin must be provisioned through a trusted out-of-band process (for example, Firebase Console or a trusted Admin SDK process).

### B. Owner and agent self-registration have role/status checks
The visible owner create rule requires the new document UID to match the authenticated UID and the role to be `owner`.
The visible agent create rule requires UID ownership, role `agent`, `active == false`, and `status == "pending"`.
Admin-only updates/deletes are visible for owner and agent records.

### C. Property moderation has protected-field comparisons
The visible property rules distinguish approved public reads from owner/agent submission and contain an `approvalFieldsUnchanged()` check for non-admin edits. This is intended to stop listing owners from changing approval and verification fields themselves.

### D. Rental moderation uses a similar pattern
The visible rental rules require new submissions to start pending and unverified and separate admin moderation/verification updates from owner/agent edits.

### E. Site reviews validate fields
The visible review create rule restricts allowed keys to name, rating, comment, status, createdAt, and language; it checks name/comment lengths, rating range 1–5, pending status, server request time, and language values `hi` or `en`. Public reads appear limited to approved reviews, while active admins can read/update/delete.

## Important unresolved checks

1. The screenshot does not provide a reliably copyable full text of every rule expression. Do not replace the deployed rules using OCR or reconstructed snippets.
2. The exact `users/{userId}` rule continues below the first screenshot's visible area and must be reviewed in full.
3. No explicit matches for `propertyEnquiries` are visible in the supplied rules screenshot, although the main application writes and reads that collection. Unless a matching rule exists elsewhere in the deployed file, Firestore's default behavior will deny those operations. Confirm the complete rules text before changing anything.
4. The source code also uses `rentals`, `properties`, `admins`, `agents`, `owners`, and `siteReviews`; confirm every query and mutation is covered by rules.
5. The main app and standalone `admin.html` / `agent.html` pages are not aligned: the standalone pages still use localStorage. The main page uses Firebase-backed flows. Avoid relying on localStorage for any trusted role or approval decision.

## Safe next step

Obtain the complete rules text directly from Firebase Console using copy/paste or a downloadable text export. Compare it with the actual collection/field usage and run tests in Firebase Emulator or a separate test project. Only then prepare a replacement rules file.

## No production changes
No rules were edited or published. No Firestore records were changed. This review is a documentation-only commit.
