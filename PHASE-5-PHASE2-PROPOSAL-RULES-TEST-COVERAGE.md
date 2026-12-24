# Phase 5 — Phase 2 Proposal Rules Test Coverage

**Status: test cases and a separate npm script added; tests have not been executed.**
**Branch:** `security/agent-firebase-auth-migration`

## Files added/updated
- `tests/firestore.phase2.proposal.test.js` — isolated suite loads `firestore.rules.phase2-proposal` directly; it does not replace the Phase 1 test suite.
- `package.json` — adds `npm run test:phase2-proposal`.

## Coverage written
- Anonymous access to approved public listing and denial for pending listing.
- Approved-only public listing query.
- Anonymous denial for private property/rental records.
- Owner access to own private records; cross-owner denial.
- Assigned agent access and unrelated agent denial.
- Active admin access; inactive admin denial.
- Non-admin denied public/private create, update, and delete.
- Admin can create an allowlisted public projection.
- Public projection rejects private phone field and invalid negative price.
- Default-deny behavior for unreviewed collections.

## Run command (in a controlled local environment)
```bash
npm install
npm run test:phase2-proposal
```

## Important limitations
- Test execution is **not performed** in this change; no pass/fail result is claimed.
- This suite tests only the isolated Phase 2 proposal file. It does not certify the existing production Rules or full application workflow.
- Proposal currently allows Admin-only writes to public/private property and rental records; owner/agent submission and moderation workflows are not yet implemented/tested in this draft.
- This is not a complete replacement Ruleset: users, owners, agents, enquiries, reviews and other collections still require reviewed rules and regression tests.
- Firebase Emulator and production deployment were not run. Live Rules, production data, `firebase.json`, and production website remain unchanged.
