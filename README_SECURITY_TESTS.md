# Firestore Emulator Security Tests — JLB

These tests run against the local Firebase Emulator and are intended to validate the review-draft rules without touching production.

## Requirements
- Node.js 20 or newer
- Java runtime supported by Firebase Firestore Emulator
- npm

## Run locally
```bash
npm install
npm run test:rules
```

The npm script starts the Firestore emulator for the test command. The test project ID is a local-only ID; do not add production credentials or deploy rules from this test folder.

## Scope
The current suite checks:
- Public reads of approved listings and denial of pending listings
- Approved-only listing query and denial of unfiltered public query
- Admin records cannot be created by clients
- Own user profile creation and role escalation prevention
- Active owner and approved agent listing creation
- Inactive/pending accounts and UID spoofing denied
- Admin moderation versus inactive admin denial
- Enquiry schema, consent, phone validation, and privacy
- Review moderation status protections

## Not a production sign-off
A passing suite is necessary but not sufficient. Before release:
1. Run tests and capture output.
2. Audit all current website pages and Firestore write payloads for schema compatibility.
3. Split public listing data from private seller contact and land-document data. Firestore rules cannot hide individual fields inside a document readable by the public.
4. Add rental workflow tests, email-verification claims, App Check/rate limiting, query coverage, legacy-data checks, and all admin/agent dashboard actions.
5. Test in a separate staging Firebase project and retain rollback rules.

Production Firestore rules remain unchanged until review and explicit rollout.
