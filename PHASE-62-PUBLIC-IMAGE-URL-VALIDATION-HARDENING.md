# Phase 62 — Public Image URL Validation Hardening (Branch Only)

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Scope: Synthetic helper + tests + report only. No live Firebase, real listing data, production website or deployment changes.

## Change
The public listing projection helper now validates optional public image URL fields before returning a projection:
- HTTPS only; rejects HTTP and non-URL schemes such as javascript.
- Rejects URL credentials (username/password).
- Rejects localhost and common private/loopback IPv4 targets.
- Limits URL strings to 2,048 characters and image lists to five items.
- Applies validation to property `image`/`images` and rental `image`/`imageUrls`.

Synthetic tests cover accepted HTTPS and rejected HTTP, javascript, localhost, loopback/private addresses, embedded credentials, and unsafe URLs inside projection fields.

## Files / commits
- Helper `scripts/public-listing-projection.js`: `6d64093c7c0893a3789490dad06a727ba77de6e7`
- Tests `tests/public-listing-projection.test.js`: `c845a03243efcd2d3dd6b9090bbcf6248d3822ef`

## Limits
This is defensive validation in a helper, not a content moderation service, not a trusted approval mechanism, and not a live-site fix. It does not prove image ownership, inspect image bytes, or restrict HTTPS hosts to an owner-approved CDN. The helper remains unwired to current marketplace reads/writes. Image/document privacy still requires a schema split and reviewed storage access controls.

## Gate
**Branch CI status: pending verification for these new commits.**
**Production: NO-GO / NOT READY.** No production Rules, Auth/Storage, live data or deployment was touched.
