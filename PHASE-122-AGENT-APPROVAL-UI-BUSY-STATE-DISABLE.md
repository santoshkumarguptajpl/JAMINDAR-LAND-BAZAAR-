# Phase 122 — Agent Approval UI Busy-State Disable

## Change
- The Admin Agent table now derives a disabled attribute for approve/re-approve, reject, and deactivate buttons from the existing approval busy lock.
- When an approval action is running, rendered controls are disabled to communicate and reinforce the single-action UI state.
- The existing handler-level busy guard remains in place as defense against programmatic or stale events.

## Security boundary
This is UI-side action sequencing only. It does not replace Firebase Auth checks or Firestore Security Rules.

## Verification
- GitHub update completed.
- Follow-up fetch verifies the table uses the busy flag and inserts the disabled attribute into all Agent status action buttons.
- No live browser interaction or Firestore Rules test performed.

## Code commit
f08d919d05d8313e233729641fdade121b1f422c
