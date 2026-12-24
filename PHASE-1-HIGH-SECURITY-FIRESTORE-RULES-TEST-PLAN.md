# Phase 1 — High Security Firestore Rules Test Plan

## Status
Review/test plan only. The high-security Rules draft has not been emulator-tested or published to Firebase production.

Draft under review:
- `drafts/firestore.rules.high-security.phase1`

## Before testing
1. Export/backup the currently published Firestore Rules from Firebase Console.
2. Confirm the Firebase project ID and target environment (emulator/staging vs production).
3. Install/use Firebase Emulator Suite and run tests against a disposable local database.
4. Never use production customer data in the emulator test fixture.
5. Inspect the client code for collection names, document fields, create/update payloads, and query filters.

## Required security tests

| Test | Expected result |
|---|---|
| Unauthenticated read of approved property | Allow |
| Unauthenticated read of pending/rejected property | Deny |
| Unauthenticated broad properties query | Deny unless query proves approved-only |
| Active Admin read all properties | Allow |
| Non-admin create property | Deny in current conservative draft |
| Non-admin edit another user's property | Deny |
| Non-admin delete property | Deny |
| Active Admin delete property | Allow |
| Agent self-registers as pending/inactive | Allow only if exact required fields and schema match |
| Agent sets active=true or status=approved at registration | Deny |
| Client creates/updates admins/{uid} | Deny |
| User reads another user's private profile | Deny |
| User updates own allowed profile fields | Allow only valid field values |
| User changes own role/uid/approval status | Deny |
| Public creates valid enquiry with consent and server timestamp | Allow |
| Public reads enquiry or customer phone list | Deny |
| Public creates malformed enquiry / invalid phone / extra fields | Deny |
| Public submits review with rating 1–5 and pending status | Allow |
| Public submits approved review or modifies existing review | Deny |
| Public reads pending review | Deny |
| Any unmatched collection read/write | Deny |

## Workflow compatibility checks
- Check the actual Owner registration payload and owner activation/approval lifecycle.
- Check the actual Agent registration payload; ensure email verification and Admin approval are enforced by trusted server-side state.
- Check property and rental create/edit payloads, including status, owner UID, agent UID, timestamps, verification flags, image/document fields, and contact information.
- Confirm approved public listing documents contain no private phone/email, identity documents, or confidential seller data. Firestore Rules cannot hide selected fields from a document that is publicly readable; move private fields to a separate protected document.
- Confirm public client queries explicitly filter status == approved. Firestore Rules are not query filters.
- Confirm Admin identity is provisioned only by trusted Firebase Console/Admin SDK, never by public client code or localStorage/sessionStorage.

## Release gate
Do not publish until:
1. All emulator security tests pass.
2. Owner/Agent workflows are mapped and validated against the exact schema.
3. Public/private listing data is separated where needed.
4. The current production Rules are backed up and a rollback plan exists.
5. The site is smoke-tested in staging with Admin, Owner, Agent, and public visitor accounts.

## Important
The current high-security draft intentionally blocks Owner/Agent property and rental writes until their exact schemas and ownership checks are reviewed. This is safer than allowing broad writes, but it may disable posting/editing in the marketplace until a compatible secure policy is added.
