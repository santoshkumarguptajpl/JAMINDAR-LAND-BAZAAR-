# Phase 1 — Emulator Test Harness Added (Run Before Release)

**Branch:** `feature/secure-auth-phase-1`  
**Status:** Test harness committed; tests have not been executed in this assistant session. This is not production-ready or deployment authorization.

## New local files

- `firestore.rules` — copy of the high-security review draft; it is the Rules file targeted by the local emulator config only.
- `firebase.json` — Firestore emulator port 8080 bound to localhost, with `firestore.rules` as emulator Rules.
- `package.json` — development dependencies and `test:rules` command.
- `tests/firestore.rules.test.js` — automated security checks for approved/pending public listing reads, query constraints, Admin provisioning, user profile role escalation, Admin/Owner listing permissions, valid/invalid enquiries, private enquiry reads, and pending review moderation.

## Run locally

From the repository root on a developer machine with Node.js installed:

```bash
npm install
npm run test:rules
```

The Firebase CLI downloads/starts a local Firestore emulator and runs Mocha tests against the Rules. The suite uses a disposable emulator project ID and seeds fixture records with Rules disabled inside the emulator test setup. It does not connect to the live Firebase project.

## Critical note

The harness and tests are committed, but **they have not been run or verified here**. A commit is not a passing test result. If any test or Rules compilation fails, fix it and rerun before relying on this policy.

## Known expected restrictions

- Owner and Agent property create/update/delete are denied by this conservative policy until a secure schema-aligned client migration is completed.
- Owner profile writes remain Admin-only.
- Admin moderation requires a trusted `admins/{uid}.active == true` record created out-of-band.
- Public approved property reads are only safe after seller phone/name and private document data are separated from public listing documents.
- Existing website and legacy portal workflows may fail if these Rules are applied to production.

## Production release gate

Do not run `firebase deploy` or replace production Rules until:
1. Emulator suite passes in the developer environment.
2. The current production Rules are backed up.
3. Sensitive property contact/document fields are moved behind private access.
4. Owner, Agent, Admin, public listings, enquiry, review, and rental workflows are migrated and regression-tested.
5. The site is smoke-tested in a staging Firebase project.
6. The project owner explicitly approves production publication.

**No live Firebase Rules, data, or website hosting were changed.**
