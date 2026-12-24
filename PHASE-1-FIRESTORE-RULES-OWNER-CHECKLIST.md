# Firestore Rules Review — Phase 1 Findings & Owner Checklist

Branch: `feature/secure-auth-phase-1`
Status: documentation only. No production Rules changed.

## What we can confirm from existing review records

The earlier screenshot-based review indicates the deployed Rules use version 2, an `isAdmin()` helper based on `admins/{uid}.active == true`, self-UID checks for owner/agent registration, pending/inactive defaults for new agents, and checks intended to preserve moderation fields during non-admin property/rental updates. Reviews also appear to validate key fields, rating range, pending status, timestamp, and language.

These are promising protections, but the source review was limited to screenshots and did not establish the full deployed Rules text.

## Priority items requiring full-rule review

1. **`users/{userId}`** — confirm exact allowed keys and updates. A broad self-update can allow role/active privilege escalation if those fields are present.
2. **`propertyEnquiries`** — main application writes customer contact details here. The prior screenshot review did not confirm a matching rule. Verify it exists, public create is tightly validated, and only authorized admins/handlers can read it.
3. **Property/rental update allowlists** — preserving approval fields is not enough if clients can edit owner IDs, agent IDs, seller identity, document URLs, or other trusted fields.
4. **Public listing privacy** — Firestore document-level reads expose every field in a readable document. Avoid putting private seller phone/email or sensitive document links in public listing docs.
5. **Agent scope** — approved status must not automatically grant access to all owner/agent records or enquiries; define assignment explicitly.
6. **Admin bootstrap** — first admin must be provisioned through a trusted out-of-band process. Never allow a user to create their own active admin document.
7. **Client query alignment** — every listing, admin, agent, rental, review, and enquiry query must be compatible with the Rules; Rules are not query filters.

## Owner checklist — before any production change

- [ ] Open Firebase Console → Firestore Database → Rules.
- [ ] Copy the entire deployed Rules source (all lines) into a text file or paste it into the review chat.
- [ ] Confirm the active Firebase project ID and whether this is production or staging.
- [ ] Confirm exact fields for `properties`, `rentals`, `agents`, `owners`, `users`, and `propertyEnquiries`.
- [ ] Back up current Rules.
- [ ] Draft replacement Rules only after complete source/schema review.
- [ ] Run Firebase Emulator tests for visitor, owner, approved agent, pending agent, inactive admin, and active admin.
- [ ] Confirm both allowed and denied operations; record test results.
- [ ] Obtain explicit owner approval before publishing Rules to production.

## Current status

This document is a review guide based on the existing screenshot-based review and source inventory. It is not a final Rules file and is not a security certification. No production Rules, records, website, or deployment were modified.
