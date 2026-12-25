# Phase 88 — Main Admin Property Table Inline Handler Refactor

**Repository:** santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-  
**Branch:** main  
**Status:** Code change committed and re-fetched for static verification

## Changes

- Removed dynamic inline `onclick` handlers from the main Admin Property table's Verify, View, Edit, Approve, Reject, and Delete controls.
- Stored the property document ID in escaped `data-record-id` attributes instead of executable JavaScript string arguments.
- Reused the existing delegated `data-admin-action` click dispatcher and added fixed action branches.
- Status values are allowlisted to `approved` and `rejected`; verification state is parsed as a boolean.
- Existing functions retain their active-admin checks and update logic.

## Static verification

Re-fetched the committed `index.html` from GitHub:
- The `renderAdminTable()` section has zero `onclick=` occurrences.
- The section has six action button types using `data-admin-action`.
- Dispatcher branches for verify, view, edit, status, and delete are present.

## Limitations

- This is static source validation, not a browser runtime test.
- Firestore Rules, Firebase authentication, malicious test records, and production behavior were not tested.
- Other inline handlers in other UI components may still exist and need a broader source-to-sink review.
- Client-side action checks do not replace Firestore Rules or server-side authorization.

## Next phase

Phase 89 — Site-Wide Inline Handler & Dynamic HTML Sink Inventory, followed by prioritized remediation.
