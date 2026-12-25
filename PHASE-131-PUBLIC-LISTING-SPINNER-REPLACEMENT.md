# PHASE 131 — PUBLIC LISTING INITIAL SPINNER REPLACEMENT

## Change
Updated `renderPublicViews()` so that it renders the current approved-or-demo property set and explicitly replaces any leftover initial spinner/loading placeholder in the public home and all-listings grids. Empty state text is rendered if the list is empty.

## Safety
No Firestore records, rules, authentication roles, or access permissions were changed. Demo listings remain labeled as examples by existing card rendering.

## Verification
GitHub `index.html` was fetched after the update and the Phase 131 code marker was confirmed. No production deployment or live mobile browser test has been performed; Vercel deployment API previously returned a 24-hour daily limit.

## Commit
`1ddbae7e31e45c92dd9bf27bde9cd8f9db42b64b`
