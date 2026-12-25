# Phase 116 — Admin Agent Approval DOM Event Delegation

## Scope
The Agent management table was rendering approval buttons with inline onclick JavaScript. This phase removes those inline handlers and uses delegated click handling on the table body.

## Changes
- Install one click listener on the table body, guarded by a dataset flag to avoid duplicate listeners during re-render.
- Buttons carry escaped UID and fixed status values in data attributes.
- Listener only accepts buttons contained by the table body and calls the existing validated setAgentApproval function.
- Existing Admin authorization and UID/status validation remain in place.

## Verification
- Updated index.html through GitHub Contents API.
- Follow-up fetch confirms the delegation guard and data attributes.
- No browser click test or live Firestore Rules test was performed.

## Code commit
2574b5615e340208ee69a10e0daa8d92f4ad190b
