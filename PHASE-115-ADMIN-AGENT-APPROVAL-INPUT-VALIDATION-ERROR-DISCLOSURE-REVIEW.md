# Phase 115 — Admin Agent Approval Input Validation & Error Disclosure

## Review
The admin Agent approval function accepts a UID and status from a globally callable client-side function. Current page buttons provide fixed values, but validating the function arguments is still useful defense-in-depth.

## Changes
- Require a non-empty string UID within a reasonable length.
- Restrict status values to exactly `approved` or `rejected`.
- Keep the existing Firebase admin authorization check before the write.
- Log technical errors for maintainers, but show a generic UI message rather than raw Firestore error details.

## Important security boundary
This client-side validation is not a replacement for Firestore Security Rules. Rules must independently ensure only a trusted Admin can update agent approval fields and prevent agents from changing their own `active`/`status` values. The deployed Console Rules were not inspected or changed in this phase.

## Verification
- Updated `index.html` via GitHub Contents API.
- Follow-up fetch confirms the input guards and generic error message.
- No live Firestore Rules or browser test was performed.

## Code commit
6ef2658a1d6cca918e6bcbd815e96403943782c6
