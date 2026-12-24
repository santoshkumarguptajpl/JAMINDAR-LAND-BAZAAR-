# Phase 1 — Firestore Emulator Security Test Procedure

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `feature/secure-auth-phase-1`  
**Status:** Test procedure only. No Rules deployed and no live data changed.

## Before running

1. Export/back up the currently deployed Firestore Rules from Firebase Console.
2. Confirm the exact Rules file to test; do not test an unreviewed guess.
3. Use a Firebase Emulator or separate staging project. Do not use production customer records.
4. Confirm the current app schema and required queries against the source code.
5. Ensure admin role documents are created only by a trusted setup step, never by user signup.

## Emulator setup (developer workstation)

Install Firebase CLI and project dependencies in the repository, then configure the Firestore emulator in `firebase.json`. Example local commands:

```bash
npm install --save-dev firebase
npm install --save-dev @firebase/rules-unit-testing
npm install --save-dev mocha
firebase emulators:start --only firestore,auth
```

These commands are a setup outline, not a claim that the repository currently has a configured test harness. Check existing package scripts and Firebase configuration before changing them.

## Required identity fixtures

Create test identities in emulator only:
- visitor: signed out
- owner A and owner B
- approved agent A and pending agent B
- ordinary authenticated user
- active Admin (trusted fixture)
- inactive Admin

Seed test documents using emulator test setup / privileged fixture context, not client-side writes.

## Access-control test cases

| Test | Expected |
|---|---|
| Visitor queries properties with `status == approved` | Allow only if approved docs contain no private fields |
| Visitor reads pending/rejected property by ID | Deny |
| Owner A reads/edits own permitted listing | Allow only approved editable fields |
| Owner A edits Owner B's listing | Deny |
| Owner changes `sellerId`, `ownerId`, `agentId`, or `listedByRole` | Deny |
| Owner changes `status`, `approvalStatus`, `verified`, or `verificationStatus` | Deny |
| Owner adds arbitrary privileged/private fields | Deny |
| Owner deletes own listing | **Deny** |
| Agent deletes own listing | **Deny** |
| Active Admin deletes listing | Allow |
| Inactive Admin performs moderation/delete | Deny |
| User creates or modifies `admins/{uid}` to self-promote | Deny |
| Public reads owner/agent private profile or enquiry document | Deny |
| Public creates enquiry with valid consent and validated fields | Allow |
| Public creates enquiry with extra keys, invalid phone, excessive text, or no consent | Deny |
| Public updates/deletes enquiry | Deny |
| Public submits review with valid rating/comment | Allow as pending |
| Public creates review already marked approved | Deny |
| Public reads approved reviews | Allow |
| Public reads pending reviews | Deny |
| Admin moderates review | Allow |

## Query behavior test

Firestore Rules are not filters. Test the exact app queries:
- Public properties: `where("status","==","approved")`
- Public reviews: `where("status","==","approved")`
- Admin full collection queries only after active Admin authorization

If a query can return a document that violates the read condition, Firestore should reject the query. Update the query or Rules intentionally; do not weaken access controls merely to make a query succeed.

## Release gate

Do not publish Rules until:
- the complete current Rules are reviewed,
- the final replacement matches the exact collection schemas,
- all positive and negative tests pass,
- existing Owner / Agent / Admin / Public workflows are regression-tested,
- sensitive fields are separated from public documents,
- the owner explicitly approves production publication.

**This procedure is documentation only. Firebase Console, production Rules, records, and Vercel deployment were not changed.**
