# Phase 93 — Browser/Staging Smoke Test Checklist & XSS Regression Cases

**Date:** 2026-12-25  
**Branch:** main  
**Scope:** Static-source test planning for public site, admin, agent portal and AI Saathi  
**Status:** Checklist prepared; browser/staging tests NOT executed.

## Current source snapshot (GitHub fetch)
| File | Source size | Inline onclick attributes (lexical count) | `.innerHTML =` assignments |
|---|---:|---:|---:|
| `index.html` | 223,344 chars | 122 | 54 |
| `admin.html` | 8,798 chars | 4 | 2 |
| `agent.html` | 13,099 chars | 3 | 0 |
| `js/jamindar-ai-saathi.js` | 42,346 chars | 0 | 2 |

Counts are simple source text matches, not parsed DOM findings. They do not prove exploitability or runtime behavior. Main-site counts differ from prior audit snapshots, so regression tracking should use a fresh, versioned baseline.

## Smoke test checklist (execute only on staging/test accounts)

### Public website
- [ ] Load home page on Android Chrome and desktop browser; check console errors and layout overflow.
- [ ] Test navigation, language control, search filters and empty-result state.
- [ ] Open property cards and detail view; confirm record ID, title, location, area and price render correctly.
- [ ] Test gallery thumbnails/main image; invalid, missing and non-HTTPS image URL should fail safely.
- [ ] Submit buyer enquiry with valid, invalid and missing fields; confirm user feedback and Firestore record.
- [ ] Check property type/category fallbacks and long text/emoji/special characters.

### Rentals and admin
- [ ] Search/filter rental records; open edit/view controls.
- [ ] Verify, approve, reject and mark-rented actions with authorized test admin; check status allowlist and persisted result.
- [ ] Review moderation: approve/reject; ensure UI reflects persisted status.
- [ ] Property table: view/edit/approve/reject/delete only with test records; confirm delete confirmation and permissions.
- [ ] Buyer enquiry status change; test allowed and unexpected status values.
- [ ] Confirm non-admin account cannot access admin actions or write privileged fields.

### Agent portal
- [ ] Test registration and login with staging identities.
- [ ] Test required fields, invalid formats, duplicate account and verification flow.
- [ ] Confirm agent can access only their own permitted records and cannot set admin/verified claims.
- [ ] Check property submit/edit workflow, file/image upload limits and error messages.

### AI Saathi
- [ ] Open/close launcher and modal on mobile/desktop.
- [ ] Search with normal Hindi/English queries, no results and long queries.
- [ ] Render property cards containing apostrophes, angle brackets, quotes, emoji and long strings.
- [ ] Confirm all record fields render as text, not executable markup.
- [ ] Enquiry button maps to the intended property and does not execute injected event attributes.
- [ ] Test empty, delayed, malformed and rejected backend responses; ensure graceful UI fallback.

## XSS regression payloads (safe inert test strings)
Use only staging data owned by the tester. Expected behavior: display as literal text or reject/normalize input; no script execution, unexpected DOM nodes, popups, navigation or network requests.
- `<img src=x onerror=alert(1)>`
- `<svg onload=alert(1)>`
- `"><button onclick=alert(1)>click</button>`
- `javascript:alert(1)` in image/link URL fields (should be rejected)
- `\u003cscript\u003ealert(1)\u003c/script\u003e` and HTML entity variations
- Property IDs with quotes/backslashes; confirm they remain data and do not alter event handling.
- Unexpected status values such as `<img>`, `javascript:`, or arbitrary strings; server should reject and UI should not treat as trusted status.

## Evidence capture
For each test, record environment/browser version, test account role, record ID (test-only), expected/actual result, console/network errors, screenshot or short screen recording, and pass/fail. Do not include real customer data or secrets in screenshots/logs.

## Release gate
- Do not label this checklist as a completed security test.
- Before production release, run tests in staging, review Firebase Auth/Firestore rules and Storage policies, inspect browser console/network, and verify admin/agent privilege boundaries.
- A clean smoke test is not a substitute for a full security assessment.

## Next phase
**Phase 94 — Firebase Auth, Firestore Rules & Storage Access-Control Review** (source and deployed policy review; avoid exposing credentials).
