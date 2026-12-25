# Phase 121 — Agent Approval Early Busy Lock

## Change
- Agent approval/rejection handler now acquires its duplicate-action lock immediately after validating UID and status.
- The lock is held across Admin authorization, confirmation, the final authorization re-check, and Firestore update.
- Rapid repeated clicks are rejected before opening overlapping confirmation dialogs or starting multiple authorization flows.
- All early exits and exceptions release the lock through `finally`.

## Security boundary
This improves client-side action sequencing only. Firestore Security Rules must enforce Admin role and allowed status changes independently.

## Verification
- GitHub update completed.
- Follow-up fetch verifies lock acquisition precedes the first awaited Admin authorization and all action paths are covered by `finally`.
- No browser rapid-click test or live Firestore Rules test performed.

## Code commit
51f9276fb405ebbb51b767778d52b890b7061c5d
