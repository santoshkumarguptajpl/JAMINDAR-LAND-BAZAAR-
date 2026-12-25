# Phase 124 — Agent Approval Busy UI Immediate Refresh

## Finding
The approval busy flag already disabled action buttons during rendering, but the table was not re-rendered when the flag first became active. Existing buttons could therefore remain visually enabled while authorization checks or confirmation were pending.

## Change
- Immediately call `renderAdminAgentTable()` after acquiring the approval busy lock.
- All Approve, Re-Approve, Reject, and Deactivate controls now reflect the busy state before asynchronous authorization/confirmation proceeds.
- In `finally`, clear the busy flag and re-render the table so controls are restored after success, cancellation, or failure.
- Preserve the existing delegated event handler and server-side Firestore authorization boundary.

## Security boundary
This is a client-side UX/concurrency safeguard, not a replacement for Firestore Security Rules. Rules must independently restrict agent status writes to authorized active admins.

## Verification
- Updated `index.html` through GitHub and fetched the latest file to verify the committed source.
- Source-level verification only; no live browser, Firebase, or Firestore Rules test was performed in this phase.

## Code commit
`2119aa9e5269deebc2664a6126e2e931fff60162`
