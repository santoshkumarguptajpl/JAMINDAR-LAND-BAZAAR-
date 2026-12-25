# Phase 84 — XSS / DOM Injection Source-to-Sink Audit

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `main`  
**Reviewed files:** `index.html`, `admin.html`, `agent.html`, `js/jamindar-ai-saathi.js`  
**Method:** Static source review. No live exploitation or deployed-site test performed.

## Executive summary
The main website and AI assistant frequently render HTML strings with `innerHTML`. Several listing and admin-rendering paths escape visible text, which is good, but some data is inserted into inline JavaScript handlers or HTML without contextual encoding. This creates potential XSS / DOM injection surfaces if attacker-controlled data can reach those records. The audit does not establish that an unauthenticated attacker can write the relevant Firestore documents.

## Findings

### F84-1 — Legacy admin page inserts database fields directly into HTML (High priority)
**File:** `admin.html`, around lines 99–119  
**Sink:** `tbody.innerHTML = filtered.map(...)`  
**Source fields:** `p.sellerName`, `p.sellerPhone`, `p.district`, `p.village`, `p.block`, `p.khataNo`, `p.plotNo`, `p.category`, `p.classType`, `p.area`, and `p.id`  
These fields are interpolated without `escapeHtml` or equivalent before HTML parsing. If a malicious value is present in the data source, markup/script injection may be possible in the admin page.

**Fix:** Escape all untrusted text at HTML rendering time, and never place untrusted IDs in inline handlers. Prefer creating DOM nodes and setting `textContent`.

### F84-2 — Main admin action buttons interpolate record IDs into inline JavaScript (High priority)
**File:** `index.html`, around lines 2028–2032 and 2532–2539  
Some IDs are HTML-escaped and then inserted inside JavaScript string literals in `onclick` attributes. HTML escaping is not JavaScript-string escaping: entity decoding and parser context can make quote/backslash payloads unsafe. In the property admin table, `p.id` is inserted into inline handlers without escaping in several buttons.

**Fix:** Remove inline event handlers from data-generated HTML. Attach event listeners after rendering and store IDs in `dataset` attributes; validate IDs and use safe DOM APIs.

### F84-3 — Rental admin ID passed through HTML escaping into inline handler (Medium/High priority)
**File:** `index.html`, around lines 2028–2032  
`escapeHtml(r.id)` is used inside quoted JavaScript arguments in generated `onclick` handlers. Escaping for HTML text/attributes does not guarantee safe JavaScript syntax.

**Fix:** Use a button `data-record-id` and a delegated click listener; do not embed database values in handler source code.

### F84-4 — Dynamic image URLs need scheme/host validation (Medium priority)
**File:** `index.html`, around lines 1395–1415, 2680–2685; edit modal image previews around 2067–2073  
Image URLs are HTML-escaped but not visibly restricted to approved schemes/hosts at these rendering points. HTML escaping prevents quote breakout but does not stop unsafe or unexpected URL schemes/hosts.

**Fix:** Validate URLs with `URL`, allow only `https:` (and explicitly approved hosts if possible), reject `javascript:` and other unexpected schemes. For thumbnails, prefer assigning `img.src` through DOM APIs after validation.

### F84-5 — AI assistant's card template uses innerHTML (Lower risk in reviewed path)
**File:** `js/jamindar-ai-saathi.js`, around lines 1458–1525  
The card template uses `innerHTML`, but the reviewed display fields are passed through the helper `escapeHtml`. This is a positive control in the inspected block. Still review any future additions, attributes, URLs, and inline handlers with their own context-specific validation.

## Positive controls observed
- Main property card text fields use `escapeHtml` in the inspected template.
- Public property detail text uses `innerText` for several fields.
- Public review output and many owner/admin table fields apply `escapeHtml`.
- AI assistant card text values are escaped in the inspected template.

## Recommended remediation order
1. Remove inline `onclick` handlers from dynamic admin/rental/property rows and use delegated event listeners with `dataset`.
2. Fix `admin.html` raw Firestore field interpolation immediately; escape text or use `textContent`.
3. Validate every dynamic `href` and `src` with scheme and host allowlists.
4. Review all remaining `innerHTML` sinks and ensure data is escaped for its exact context (HTML text, attribute, URL, or JavaScript).
5. Verify Firestore Rules prevent unauthorized users from writing/modifying listings, reviews, agents, owners, and admin records.
6. Add safe regression test strings such as `<img src=x onerror=alert(1)>`, quotes, backslashes, and `javascript:` URLs; verify they render inertly.

## Status and limitations
- **Confirmed by source:** raw database field interpolation exists in the legacy `admin.html`; several data-generated inline handler contexts exist in `index.html`; dynamic image URL validation is not evident in reviewed render paths.
- **Not confirmed:** exploitable remote XSS from a public account, Firestore Rules weakness, successful payload execution, or production exposure.
- **Not tested:** live Firestore writes, authenticated admin UI, browser DOM behavior, CSP protections, or deployed version.
- **No source code was modified in this audit phase.**

## Next suggested phase
**Phase 85 — Targeted XSS Remediation Plan and Safe DOM Rendering Refactor**. Implement fixes on a dedicated branch or patch, test against a staging Firebase project, and avoid production deployment until verified.
