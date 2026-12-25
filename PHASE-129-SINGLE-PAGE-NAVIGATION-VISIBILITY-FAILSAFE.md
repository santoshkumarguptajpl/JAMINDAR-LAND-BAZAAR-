# PHASE 129 — SINGLE-PAGE NAVIGATION VISIBILITY FAIL-SAFE

## Change
Updated `switchView(viewId)` in `index.html` to hide/show all app views using both Tailwind `hidden` and the site's `hidden-view` class, plus explicit `style.display` and `aria-hidden` state. This makes the page switching less dependent on Tailwind CDN CSS successfully loading. Added a console diagnostic and optional user-facing notice when a requested view ID is missing.

## Scope
- Preserved the existing site layout and view IDs.
- Did not change Firebase authentication, Firestore rules, user roles, or property records.
- This is a GitHub source change only; production deployment and browser verification are not confirmed.

## Commit
`d1718581fb92d2aa4eb8453cd424aa9fbd762d90`
