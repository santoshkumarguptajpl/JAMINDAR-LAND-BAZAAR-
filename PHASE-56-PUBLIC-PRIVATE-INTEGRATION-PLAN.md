# Phase 56 — Public/Private Listing Integration Plan and Blockers

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Scope: Repository-only planning and static evidence. No production Firebase changes, data writes, deployment or provider console access.

## Why direct integration is not safe yet
Current `index.html` property submission writes one document to `properties/{id}` containing both public card data and private values such as seller phone/name, sellerId/ownerId/agentId/adminId, khata/plot, consent audit and document fields. Approved listing queries read the whole document. Firestore document reads cannot redact individual fields, so a UI-only hide or projection after a public read does not protect the underlying private data.

Current rental submission similarly writes exact address, contact name/phone and owner/agent/admin IDs in `rentals/{id}`; public approved rental reads expose whole documents.

The separate Phase 2 Rules proposal currently allows public reads of approved documents and has Admin-only writes for public and private projection docs. It is not wired to `firebase.json`, and it omits several existing collection workflows from its full Ruleset. Switching to it now would likely break current seller/owner/agent/customer functionality and would not solve legacy documents without migration.

## Required coordinated implementation sequence
1. **Owner policy and schema approval:** decide which locality, parcel details, seller identity, contact channels, image types and verification markers are permitted in public pages. Confirm contact reveal/enquiry design.
2. **Complete schema inventory:** compare current client writes, every Firestore collection, actual live variants (sanitized), admin review and dashboard queries. Record unknown/legacy fields and counts; no real records in this repo.
3. **Write path split:** property submission creates private intake data only (pending, untrusted); Admin review creates or updates the public projection using server/Admin-controlled status. Client must never set public approved/verified state.
4. **Rental write path split:** same model, with exact address and contact details restricted to private record.
5. **Read path changes:** public home/search/detail pages read only projection docs. Owner/agent/admin dashboards read private docs through reviewed permissions. Enquiry flow reveals contact only through approved, rate-limited and consented path.
6. **Rules replacement preparation:** merge the complete Phase 1 collection coverage with Phase 2 public/private rules; don't deploy a partial ruleset. Review agent assignment authorization and Admin provisioning.
7. **Legacy document migration:** dry-run only first; map each source field to public/private destination, preserve IDs/timestamps, reject unknown fields, log counts/errors without personal data, and provide idempotence + rollback.
8. **Regression suite:** anonymous/public, pending listing, active owner, unrelated owner, approved agent, unapproved agent, active admin, inactive admin, customer enquiry, unknown fields, status tampering, document URLs, contact/parcel leaks, Storage uploads.
9. **Preview and operational rehearsal:** isolated Firebase project, synthetic data, backup/restore and rollback proof, privacy review and app workflow acceptance.
10. **Production gate:** require explicit owner approval for exact Rules publish, migration, Auth/Storage provider changes and deployment sequence.

## Must-fix findings carried forward
- `agent.html` uses localStorage to remember agent login/profile and implements a browser-side phone/password account flow. Keep this legacy entry blocked from being considered secure until Firebase Auth migration is complete.
- `agent-auth-v2.html` is a preview, not confirmed production replacement. Check approval state, email verification, password reset and existing agent compatibility before linking it.
- Cloudinary unsigned upload preset is client-used. Provider-side preset restrictions, quotas, allowed formats, moderation, folder controls and abuse defenses remain unverified.
- Firebase web config is public client config; confirm API key restrictions and backend security. No service-account secrets should ever be shipped client-side.

## Current evidence
- Phase 54 allowlist projection helper + synthetic tests + dedicated CI workflow.
- Phase 55 reports successful projection privacy CI run #1, migration gate run #20 and Firestore Rules run #98.
- Phase 55 success proves helper/test suite only; not that the current website has been integrated or live data is protected.

## Gate
**Production remains NO-GO / NOT READY.** This plan must be followed before any live Rules, migration, Storage/Auth or deploy action.
