# Phase 97 — Legacy Admin Inline Tab Handler Removal & Safer Event Delegation

**Date:** 2026-12-25  
**File:** admin.html  
**Pre-patch SHA:** cd9361a9e47d6628e51a60714883c5a94cfb86f2  
**Code commit:** db63bba147d1d2bcd17f923cc38371347d4e5a73  
**Method:** Static source patch and GitHub re-fetch; no browser test.

## Finding

Four admin tab buttons used inline `onclick="switchTab(...)"` handlers, invoking a global function from HTML.

## Patch

- Added stable `id="adminTabs"` to the tab container.
- Replaced inline handlers with `data-admin-tab` values: pending, approved, rejected, all.
- Added one delegated click listener on the container.
- Validates requested tab status against an allowlist.
- Updates active tab class and calls the existing `loadAdminProperties(status)` function.
- Removed the old global `switchTab(status, btnElement)` function.

## Re-fetch verification

- Old tab inline onclick patterns absent: true
- `data-admin-tab` markup present: true
- Delegated listener present: true
- Tab allowlist present: true
- `switchTab` function absent: true
- Property-row status action still uses its separate delegated listener.

## Security boundary

This removes inline tab event handlers but does not provide authentication or server-side authorization. The legacy admin still reads and writes property status in browser localStorage, as documented in Phase 96. Firebase-backed admin access remains a separate migration requirement.

## Limitations

Static source review only. No browser/staging execution, Firebase Rules test, or production data operation was performed.

## Next phase

**Phase 98 — Legacy Agent Portal LocalStorage Registration, Login & Password Persistence Review**
