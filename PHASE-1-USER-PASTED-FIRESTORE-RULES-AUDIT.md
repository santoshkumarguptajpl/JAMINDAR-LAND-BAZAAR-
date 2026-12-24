# Firestore Rules Audit — User-Pasted Rules (Phase 1)

Date: 2026-12-24
Branch: `feature/secure-auth-phase-1`
Scope: Audit of the exact Rules text pasted by the project owner in chat. This is not a Firebase Console read and not proof that the pasted text exactly matches the deployed file.

## Executive summary

**Do not publish the pasted text as-is.** The snippet appears incomplete or mixed with HTML-escaped content and possibly misplaced collection rules. Several access controls are too broad even if the syntax is repaired.

## Critical findings

### 1. `users/{userId}` permits unrestricted self-update and self-delete
Current:
```
allow update: if isAdmin() || isOwner(userId);
allow delete: if isAdmin() || isOwner(userId);
```
A user can change every field in their own document. If the app stores `role`, `active`, `admin`, verification, account status, or other trusted fields there, the user may be able to self-promote or bypass workflow controls. Self-delete may also remove account/profile records the app expects to retain.

**Fix direction:** restrict create/update to explicit allowed keys and immutable identity/role fields; make deletion admin-only or define a separate tightly scoped deletion flow. Need exact user schema before writing final rules.

### 2. Property owner/agent update allows changing many untrusted fields
The current property update rule preserves `ownerId`, `agentId`, `listedByRole` and approval/verification fields, but does not restrict the rest of the document keys or fields. Owner/agent could potentially alter title, location, price, seller contact, documents/URLs, listing metadata, or add arbitrary fields.

**Fix direction:** use `diff().affectedKeys().hasOnly([...])` with a confirmed owner/agent editable-field allowlist; also require the correct seller ownership field to match the authenticated UID and enforce field types/limits.

### 3. Owner/agent property deletion is allowed
Current rule permits owner/agent deletion of their own listing. This may be intended, but if the desired policy is admin-only deletion, it is a gap. Deletion also bypasses any audit trail.

**Fix direction:** decide product policy. Prefer a soft-delete or `withdrawn` status field with admin-visible history instead of hard delete, if records must be retained.

### 4. Owner and agent registration allow extra fields
Owner create checks UID and `role == owner`; agent create checks UID, role, inactive and pending. Both lack `keys().hasOnly/hasAll` and strict field type/length validation. A client can add arbitrary fields not anticipated by the UI.

**Fix direction:** validate exact allowed keys and ensure privileged fields are fixed to safe values. Confirm owner schema before constraining.

### 5. Admin create relies on an existing admin
`allow create: if isAdmin()` for `admins/{userId}` prevents the first admin from self-provisioning through this rule, which is good. But the initial admin must be created through a trusted out-of-band process (Console or trusted Admin SDK). Keep this safeguard; never permit normal self-registration as admin.

### 6. Public property reads expose every field in approved documents
Firestore document-level access means a public approved listing read returns all fields in that document, not just fields displayed by the page. If seller phone/email, private notes, ID images, land documents, or private URLs are stored there, approved listing reads can expose them.

**Fix direction:** split public listing data from private seller/verification data into separate documents/collections with stricter rules.

### 7. `siteReviews` create validation is a useful baseline, but needs refinements
It limits keys and validates rating, status, timestamp, language, and string lengths. It does not appear to reject whitespace-only names/comments or sanitize unsafe text at display time. Rules cannot perform HTML sanitization; render text safely in the app. Consider a stricter name minimum and basic content validation.

Admin update/delete is broad but admin-only; confirm that only the exact intended review moderation fields can change if preserving reviewer content is important.

### 8. The pasted text appears structurally incomplete / mixed
The `properties` create rule shown starts but is cut off after `listedByRole`. Then a comment and a second `allow create` statement for rentals appear before the properties block closes. This rental create rule is apparently inside `match /properties/{propertyId}`, not `match /rentals/{rentalId}`, unless text was accidentally omitted or reordered while pasting.

Additionally, parts contain HTML entities such as `&amp;&amp;`, `&#91;`, and `&lt;`; those are not valid Firestore Rules source if literally present. The snippet as pasted is not a safe copy-and-paste deployable file.

### 9. Enquiry collection rules are missing from this pasted snippet
The app inventory previously identified `propertyEnquiries`. No match for it is present here. If there is no other rule in the complete deployed file, operations on this collection will be denied by default. Do not add a public read rule for enquiries; they contain buyer contact data.

## Positive controls already present

- `isAdmin()` requires an authenticated UID and active admin document.
- Owner/agent create rules bind the document UID to the authenticated UID.
- New agents are required to start inactive and pending.
- Property/rental moderation fields are compared for non-admin updates in the visible helper.
- Reviews are created as pending and use `request.time`.

## What is needed before a corrected full Rules file

1. Paste the full raw Rules from Firebase Console without HTML escaping, including the complete `properties` and `rentals` blocks and all closing braces.
2. Confirm exact fields used in `users`, `owners`, `agents`, `properties`, `rentals`, and `propertyEnquiries`.
3. Confirm policy: may sellers withdraw/delete their listings, and which profile fields can users edit?
4. Test the proposed replacement in Firebase Emulator or a separate staging project against visitor, owner, approved agent, pending agent, inactive admin, and active admin.
5. Back up deployed Rules and get owner approval before publishing.

## Production status

No Rules were edited or deployed. No Firestore records were changed. This audit is documentation only.
