# Phase 91 — Inline Handler Removal & Safe Event Delegation

**Date:** 2026-12-25  
**Branch:** `main`  
**Scope:** Targeted remediation in `index.html` following Phase 90 findings.  
**Method:** GitHub source patch followed by re-fetch and static pattern checks. No browser/staging test performed.

## Code changes

1. **Property detail card action**
   - Replaced dynamic `onclick="openPublicPropertyDetail('${p.id}')"` with a `data-property-detail-id` attribute.
   - Added delegated click handling that passes the ID as a normal string argument.

2. **Public property gallery thumbnails**
   - Removed inline handler that embedded an image URL into JavaScript source.
   - Added `data-detail-image-url` and delegated click handling.
   - Gallery click now checks that the URL begins with HTTPS before assigning it to the main image `src`.

3. **Admin buyer-enquiry status selector**
   - Replaced dynamic inline `onchange` with `data-enquiry-record-id`.
   - Added delegated `change` handling and passes the selected status value to the existing update function.
   - Existing status allowlist remains in `updatePropertyEnquiryStatus()`.

4. **Rental card type label**
   - Replaced raw `p.type` fallback with a known-type mapping and `Other` fallback.
   - Escapes the displayed type label before interpolation.

## Static re-fetch verification

After commits, `index.html` was fetched again from GitHub `main` and checked:
- Property card inline detail handler pattern: **not found**
- Gallery inline JavaScript URL handler pattern: **not found**
- Enquiry inline status onchange pattern: **not found**
- Delegated property-card listener selector: **present**
- Delegated gallery listener selector: **present**
- Delegated enquiry change listener selector: **present**
- Raw rental type fallback `|| p.type;`: **not found**

## Commits

- Handler refactor: `3b933b826a0c2c82254f733cfee1a823751e1d3b`
- Gallery HTTPS prefix check refinement: `5dc63f136ce63e4d1dcf7774019eedec806232d0`

## Limitations

- This is a targeted source patch, not a complete site-wide removal of inline handlers.
- No browser execution, staging smoke test, deployed-site validation, or Firestore Rules review was performed.
- HTTPS prefix validation does not enforce a specific trusted host allowlist.
- Other previously inventoried inline handlers and HTML sinks remain for subsequent phases.

## Next recommended phase

**Phase 92 — AI Saathi HTML Template Sink Audit & Safe Rendering Remediation**  
Review the three AI assistant `.innerHTML` locations identified in Phase 89; trace interpolated content and replace unsafe rendering patterns where justified.
