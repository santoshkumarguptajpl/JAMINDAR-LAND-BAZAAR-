# Phase 90 — Main Website Dynamic HTML Sink Deep Review

**Date:** 2026-12-25  
**Branch:** `main`  
**Reviewed source:** `index.html` (latest GitHub fetch; blob SHA `5fcf0399dfc4c67b48b95f58cd53e73fc1abe0bc`)  
**Method:** Static contextual review of selected rendering functions and Firestore-backed records. No runtime exploit, browser, or staging test performed.

## Executive summary

The previous phase inventoried `.innerHTML` usage. This phase traced selected sinks back to their data sources and reviewed escaping contexts. Several templates escape ordinary text fields with `escapeHtml()`, which is a useful HTML-text defense, but HTML escaping alone is not a safe encoder for values embedded inside JavaScript strings or event-handler attributes.

**Highest priority remaining issue:** dynamic property IDs and image URLs are embedded into inline JavaScript handler source in generated markup. Those values need to be removed from handler code, not merely HTML-escaped.

## Contextual findings

### P1 — Property card ID in inline JavaScript handler
**Location:** `buildCard()`, around source lines 1440–1450 in reviewed snapshot.

The card template includes a handler similar to:
```html
<button onclick="openPublicPropertyDetail('${p.id}')">
```

The property ID originates from property records and is inserted into a JavaScript string literal inside an HTML attribute. `escapeHtml()` is not applied to `p.id` here and, even if it were, HTML escaping would not constitute JavaScript-string encoding.

**Recommended fix:** replace the inline handler with a button carrying a validated `data-property-id`; use one delegated listener and pass the attribute value as a normal string argument. Validate IDs to a documented format or retrieve by exact record ID without constructing executable code.

### P1 — Property detail image URL inside inline handler
**Location:** `openPublicPropertyDetail()`, around line 2712.

Thumbnail buttons are generated with an inline handler that places `u` into JavaScript source:
```html
<button onclick="document.getElementById('pubDetailMainImage').src='${escapeHtml(u)}'">
```

The URL is HTML-escaped, but is still used inside a JavaScript string in an event handler. Quotes, backslashes, and other JavaScript syntax need context-specific treatment; HTML encoding does not reliably prevent breaking out of the JS string. This is a potential injection sink if attacker-controlled image URLs can enter the property record.

**Recommended fix:** use thumbnail `data-image-url` attributes plus delegated click handling; assign the selected URL to `img.src` only after URL validation (HTTPS and an approved host policy, if suitable for product requirements).

### P1/P2 — Buyer enquiry status onchange handler
**Location:** `loadPropertyEnquiriesForAdmin()`, around lines 2671–2683.

The select element builds an inline handler containing Firestore record ID:
```html
<select onchange="updatePropertyEnquiryStatus('${escapeHtml(q.id)}',this.value)">
```

Again, the record ID is inserted into JavaScript code and HTML escaping is not JavaScript-context encoding. The status options are currently built from a fixed local allowlist, and the update function also validates status values; retain that check.

**Recommended fix:** add `data-enquiry-id`, bind a delegated `change` listener, and pass `select.value` as a plain value. Validate the record ID at the database update boundary.

### P2 — Rental card type label
**Location:** `rentalCard()`, around lines 1790–1800.

The type label is selected from a mapping but falls back to raw `p.type`:
```js
const typeLabel = knownTypes[p.type] || p.type;
```

That fallback is interpolated into HTML without `escapeHtml()`. If a database record contains an unexpected type string, it may be interpreted as markup.

**Recommended fix:** use a known-type allowlist and a safe generic fallback such as `"Other"`; escape any fallback text before interpolation.

### P2 — Property card image URL
**Location:** `buildCard()`, around lines 1400–1415.

The `p.image` value is HTML-escaped before being placed in `img src`. HTML attribute escaping helps prevent markup breakout, but does not enforce a safe URL scheme or host. Reject unwanted schemes such as `javascript:` and `data:` where not needed; consider HTTPS-only image URLs or a documented provider allowlist. Review image arrays similarly.

### P2 — Admin enquiry telephone link
**Location:** `loadPropertyEnquiriesForAdmin()`, around lines 2675–2679.

The customer phone is HTML-escaped and placed in a `tel:` URL. Validate/normalize it to digits and an optional leading country code before creating the link. Escaping does not verify that the destination is a legitimate phone number.

## Lower-risk patterns observed

- Owner dashboard property/rental rows and review content use `escapeHtml()` for several text fields.
- Public review text/name are escaped before interpolation.
- Status class selection in review rendering uses a small conditional set; keep status values constrained to known enums.
- Preview image markup uses `URL.createObjectURL(file)` after client-side MIME and size checks. These checks improve UX but are not a server-side file-security guarantee.
- Many `.innerHTML` assignments are fixed loading/empty/error messages or static UI markup. They are not automatically vulnerabilities.

## Remediation order

1. Remove inline handlers containing record IDs or URLs: property card detail button, detail gallery thumbnails, and enquiry status select.
2. Add URL validation helper for property/rental image fields and enforce it consistently on rendering and data submission.
3. Replace raw `p.type` fallback with a known type enum and escaped safe fallback.
4. Normalize phone numbers before `tel:` links.
5. Continue reviewing remaining `innerHTML` sites; distinguish fixed UI markup from data-bearing templates and document source/encoding context for each.
6. After patching, run staging smoke tests for property cards/detail gallery, rental listings, admin enquiry status updates, owner dashboard, and image previews. Include a controlled XSS regression payload in text fields and record IDs only in a test environment.

## Verification limitations

- Static source review only.
- No live exploit attempt, browser test, Firebase Rules review, backend validation test, or deployed-site confirmation.
- This report identifies context-risk patterns; it does not claim confirmed exploitability or prove the application secure.
