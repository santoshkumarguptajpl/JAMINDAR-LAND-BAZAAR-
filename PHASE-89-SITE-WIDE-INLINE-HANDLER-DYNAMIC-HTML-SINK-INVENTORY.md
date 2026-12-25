# Phase 89 — Site-Wide Inline Handler & Dynamic HTML Sink Inventory

**Date:** 2026-12-25  
**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `main`  
**Scope:** Static source inventory of the latest fetched `index.html`, `admin.html`, `agent.html`, and `js/jamindar-ai-saathi.js`. This is not a live penetration test, browser test, or Firebase Rules review.

## Summary

| File | Inline `onclick=` matches | `.innerHTML =` matches | `.outerHTML =` | `insertAdjacentHTML(` | `eval(` |
|---|---:|---:|---:|---:|---:|
| `index.html` | 124 | 54 | 0 | 0 | 0 |
| `admin.html` | 4 | 2 | 0 | 0 | 0 |
| `agent.html` | 3 | 0 | 0 | 0 | 0 |
| `js/jamindar-ai-saathi.js` | 0 | 3 | 0 | 0 | 0 |

Counts are lexical matches, not confirmed exploitable vulnerabilities. The main page contains a large number of inline handlers; some are fixed trusted markup, while dynamic templates and interpolated record values need individual context review. `href/src` occurrences include ordinary static links and resource imports; they are not all dynamic URL sinks.

## Findings & priorities

### P1 — Main-page generated markup and event-handler contexts
- `index.html` has numerous inline handlers and 54 `.innerHTML =` assignment sites.
- Previously remediated admin property, rental and review table handlers are now data-attribute/delegated-handler patterns in the reviewed sections, but site-wide residual handlers remain.
- Review all generated property/rental/review cards and any handler strings that interpolate IDs, status values, user-submitted content, or Firestore fields.
- For DOM rendering, prefer `createElement`, `textContent`, and validated attributes. Avoid putting untrusted values into HTML strings or JavaScript handler source.
- Validate record IDs and enum/status values at the event boundary; use allowlists for action names.

### P1 — AI assistant dynamic HTML templates
- `js/jamindar-ai-saathi.js` contains 3 `.innerHTML =` assignments at source lines 1458, 1656 and 1702 in the fetched snapshot.
- These may be static UI templates or interpolated content; review the full data flow for each sink before classifying as safe.
- Keep user/model/property text as text nodes or escape it for the exact HTML context. Avoid treating generated response text as trusted markup.

### P2 — Agent page inline handlers
- `agent.html` has 3 inline handlers in the fetched snapshot, including logout and auth-tab controls.
- These appear to be fixed function calls in static markup, not dynamically constructed handler strings. Prefer delegated listeners or direct JS event binding for consistency and to reduce future injection risk.

### P2 — Admin page residual inline handlers / HTML writes
- `admin.html` has 4 inline handlers in static tab buttons and 2 `.innerHTML =` assignments for empty-state rows (source lines 98 and 108).
- The empty-state strings are static and do not currently interpolate record data in the matched lines. Consider replacing with DOM APIs as defense-in-depth; retain current safe DOM approach for populated property rows.

### P3 — URL assignment review
- Static inventory found `href/src` assignments and markup attributes across the files. No `outerHTML`, `insertAdjacentHTML`, `document.write`, or direct `eval(`` matches were found.
- In any dynamic image/link rendering, enforce permitted schemes (typically HTTPS, with narrowly defined exceptions) and avoid javascript/data URLs where not needed.

## Recommended next steps

1. **Phase 90:** Review the remaining `index.html` dynamic card/modal/template sinks one-by-one; classify each as static, escaped, or untrusted-data flow.
2. **Phase 91:** Refactor residual dynamic inline handlers in the main page into delegated `data-action` listeners, preserving existing function behavior.
3. **Phase 92:** Audit AI assistant HTML templates at the three listed sink locations and replace unsafe interpolations with safe DOM/text rendering where applicable.
4. **Phase 93:** Run staging browser smoke tests for home/property/rental/admin/agent/AI flows, plus a controlled XSS regression checklist.
5. Review Firebase Firestore rules and write permissions separately; this source inventory does not prove database access is safe.

## Verification limitations

- Files were fetched from GitHub `main` and inspected statically.
- No browser execution, test suite, deployed-site validation, Firebase Rules simulation, or exploit verification was performed.
- Counts and line references may change after later commits.
