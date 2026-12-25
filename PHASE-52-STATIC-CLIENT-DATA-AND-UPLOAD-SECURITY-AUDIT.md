# Phase 52 — Static Client Data, Authentication and Upload Security Audit

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Scope: Static source review of branch HTML/JS and isolated Rules proposal. No live project access, real data, uploads, or production changes.

## Findings

### High — Approved property documents expose private fields to every public reader
In `index.html`, the property submission payload writes seller/contact and parcel identifiers into `properties/{id}` including seller name/phone, khata, plot, agent/owner identifiers, document metadata and other fields. Public UI reads the whole approved document using a `status == approved` query and renders some seller phone/contact information. Firestore Rules grant document-level read access, not field-level redaction; any public reader can fetch all fields in an approved document even if the UI hides them.

**Required remediation:** introduce reviewed public-safe property/rental projections and separate private records. Change client reads, admin/owner/agent queries, enquiries and Rules together. Inventory and migration-map every existing field before rollout. Do not merely hide fields in the UI.

### High — Legacy agent page stores password in browser localStorage
`agent.html` implements its own phone/password database in `localStorage`, saves plaintext password and current-agent state, and authenticates by comparing local values. This is not Firebase Authentication, not server-side identity verification, and must not be treated as a secure account system.

**Required remediation:** migrate/redirect the legacy agent entry point to the reviewed Firebase Auth preview only after compatibility checks; remove local password persistence and test existing agent workflows. No production redirect or removal was made in this audit.

### High / needs provider-side review — Browser uploads use a Cloudinary unsigned preset
`index.html` sends property/rental images to Cloudinary using a browser-visible cloud name and upload preset, then stores returned URLs in Firestore. Client validation checks file type/size/count, but these checks can be bypassed by direct API calls. The preset's provider-side restrictions, quota, moderation, allowed formats, folder controls and abuse protections were not inspected.

**Required remediation:** review Cloudinary preset settings with the owner/provider console; restrict or replace unsigned uploads with signed server-controlled upload authorization, verify server-side file constraints and quotas, and test abuse/rate-limit handling. Do not revoke or rotate the preset until the app's replacement upload flow is ready.

### Medium — Demo content includes seller contact and land identifiers
Static `DEMO_PROPERTIES` contains phone, khata and plot values. They are labeled demo, but contact/parcel-shaped values in public source can confuse users or resemble real records.

**Required remediation:** use clearly synthetic, non-contact demo fixtures and explicit “sample only” UI; ensure demo listings never imply actual verified availability.

### Medium — Firebase web config/API key is embedded in public HTML
Firebase web client configuration is shipped in `index.html` and the Auth preview. A Firebase web API key is generally a client identifier, not a server secret, but it must have correct API restrictions, Firebase Auth/Firestore/Storage controls and quota monitoring. Do not expose service-account credentials or Admin SDK keys in client code. The visible key was not copied into this report.

## CI status from Phase 51
- Firestore Rules Emulator Tests run #89: success.
- Migration Gate Validator Tests run #11: success.
- These tests cover the Rules draft and local tools, not production deployment configuration, Cloudinary settings, legacy client password storage, or actual live records.

## Recommended order for next implementation phases
1. Define public/private listing schema and field map; test projection builder on synthetic data.
2. Update listing, rental, admin, owner, agent and enquiry UI/API queries as a coordinated preview-only change.
3. Add tests proving public reads only see projection fields and owner/agent/admin private access is properly scoped.
4. Replace legacy localStorage agent password flow with Firebase Auth, preserving a fallback plan and testing signup/login/reset/approval.
5. Add upload abuse protection and provider configuration review.
6. Complete live inventory, sanitized migration dry-run, isolated backup/restore and rollback, then owner review.
7. Only then request explicit authorization for exact production rollout steps.

## Gate
**Production remains NO-GO / NOT READY.** This audit identifies risks; it does not remediate live data or prove provider/production settings.
