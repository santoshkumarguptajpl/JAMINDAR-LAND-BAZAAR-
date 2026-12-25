# Phase 85 — XSS Remediation & Safe DOM Rendering

**Repository:** santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-  
**Branch:** main  
**Scope:** Targeted remediation planning based on Phase 84 static source review  
**Status:** Source inspected; no application code changed in this phase

## Findings revalidated

### 1. Standalone admin property table
In `admin.html`, property values from localStorage are interpolated into `tbody.innerHTML`. Fields include seller name/phone, location, khata/plot, category/class, area, and record ID. The Approve/Reject controls also place `p.id` inside inline JavaScript handlers. HTML escaping alone would not safely encode an arbitrary ID for a JavaScript string context.

### 2. Main admin rental table
In `index.html` around the rental admin renderer, visible data fields use `escapeHtml`, but IDs are inserted into inline `onclick` arguments for edit, verification, and status actions. Escaping HTML is not a reliable defense for the JavaScript-handler context.

### 3. Main admin property table
The property table escapes visible text fields, but raw `p.id` is inserted into inline handlers for verification, view, edit, approve/reject, and delete. This remains a context-sensitive injection risk if IDs can contain unexpected characters.

### 4. Admin review controls
The admin review renderer escapes review text, but review IDs are interpolated into inline `onclick` handler arguments. Move IDs into DOM data attributes and use delegated event handling.

## Recommended remediation

1. Remove inline JavaScript handlers from dynamically rendered admin rows.
2. Put record identifiers and action values in properly assigned `data-*` attributes (prefer DOM APIs / `setAttribute` over string concatenation).
3. Add one delegated click listener per table/container. Read action and record ID from the clicked button, validate the action against a fixed allowlist, then call existing functions.
4. For the standalone `admin.html`, render untrusted fields with `textContent` and build table cells with DOM APIs, or ensure every interpolated value is HTML-escaped with a dedicated helper. Do not reuse HTML escaping for JavaScript contexts.
5. Validate remote image URLs against allowed schemes and hosts before assigning them to image elements.
6. Preserve existing admin authentication checks and Firestore rules; client-side rendering fixes do not replace authorization.

## Verification plan

- Search all dynamic `innerHTML` renderers and inline `onclick` strings for data interpolation.
- Confirm no untrusted ID is embedded in executable JavaScript or HTML attributes.
- Run syntax checks on extracted scripts and review diffs for behavior preservation.
- Test with harmless payload strings such as `<img src=x onerror=alert(1)>` and quote/backslash-containing IDs in a non-production test dataset.
- Perform browser/admin and Firestore integration testing in staging before deployment.

## Limitations

This is a source-level assessment and remediation plan. No live exploit was run, no Firestore rules or deployed environment were tested, and no application code was patched in this phase. A code patch should be made and tested in a dedicated follow-up commit before production release.
