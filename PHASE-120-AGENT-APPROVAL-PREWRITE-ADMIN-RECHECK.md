# Phase 120 — Agent Approval Pre-Write Admin Recheck

## Change
- The Admin agent approve/reject flow still performs its initial authorization check and confirmation prompt.
- After confirmation and after acquiring the duplicate-action guard, it now re-runs `requireActiveAdmin()` immediately before the Firestore status update.
- If the session, email verification, or Admin profile authorization has changed, the operation exits without issuing the status write; the busy guard is released by `finally`.

## Security boundary
This is a client-side defense-in-depth check, not a substitute for Firestore Security Rules. Rules must independently require a verified, active Admin and constrain which Agent fields/statuses can be updated. A role change occurring after the final client check must still be blocked server-side.

## Verification
- GitHub update completed.
- Follow-up fetch confirms the second authorization call is placed inside the guarded try block immediately before the Agent update.
- No browser confirmation-flow test or live Firestore Rules test was performed.

## Code commit
e1e765904f91e1a228bab7edef1a95484dd20821
