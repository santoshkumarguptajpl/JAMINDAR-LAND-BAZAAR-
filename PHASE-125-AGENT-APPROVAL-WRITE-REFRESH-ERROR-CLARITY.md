# Phase 125 — Agent Approval Write vs Refresh Error Clarity

## Finding
The agent status write and the subsequent Admin table reload share one try/catch. If the Firestore update succeeded but table reload failed, the old error message could incorrectly imply that the status write itself had failed.

## Change
- Track whether the Firestore status update completed successfully.
- If a later table refresh fails, show a distinct message explaining that the status is saved but the Admin table needs reloading.
- Keep the existing generic failure message for authorization or write failures.
- Preserve the approval busy lock, immediate disabled-button redraw, final re-enable redraw, and active-admin rechecks.

## Security boundary
This improves client-side error clarity only. Firestore Security Rules remain responsible for enforcing authorization and allowed status changes.

## Verification
- Updated `index.html` through GitHub and fetched the latest source to verify the committed change.
- Source-level verification only; no live browser, Firebase, or Firestore Rules test was performed.

## Code commit
`0f0d444005044e51da5e1b5b4f82c5d533559d48`
