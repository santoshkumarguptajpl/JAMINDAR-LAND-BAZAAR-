# Phase 1 Firestore Collection Inventory

Audit date: 2026-12-01
Source inspected: `index.html` on the repository default branch.

This inventory is derived from client-side Firestore calls found in the current source. It is not a substitute for the deployed Firestore Security Rules.

## Collections found in the main application

| Collection | Observed use in source | Minimum security intent to validate |
|---|---|---|
| `admins` | Read current user's admin document; check `active === true` | User may read only their own admin record; clients must not create or promote admins |
| `agents` | Agent registration, own profile lookup, admin list, approval updates | Agent may create/read own application; only admin may approve, deactivate, or change role |
| `owners` | Owner registration, own profile lookup, admin/owner checks | Owner may create/read own record; no self-promotion to admin |
| `properties` | Public approved query, owner posting/list, admin moderation, verification, deletion | Public read only approved records; owner/agent limited to permitted own/assigned records; admin-only moderation and verification |
| `propertyEnquiries` | Public enquiry creation; admin listing and status updates | Public create with strict field validation/rate controls; only authorized admin or assigned handler can read/update |
| `rentals` | Public approved query, owner posting, admin moderation and verification | Public read only approved records; owner/agent limited to own/assigned records; admin-only moderation |
| `siteReviews` | Collection name appears in admin review workflow | Confirm exact read/create/update behavior before writing rules |

## Important observed data fields and workflows

- Admin authorization checks `admins/{uid}.active === true`.
- Agent approval updates `agents/{uid}` with `status` and `active`.
- Agent signup initially writes `active: false` and `status: "pending"`.
- Owner signup writes `owners/{uid}` with `role: "owner"` and `active: true`.
- Public property listing query filters `status == "approved"`.
- Property moderation updates `status`; verification updates `verificationStatus` and `verified`.
- Public rental listing query filters `status == "approved"`; admin updates rental status and verification fields.
- Public property enquiry creation writes customer contact details and property references.

## High-priority rules checks

1. Do not allow a user to create or update their own `admins/{uid}` record.
2. Do not trust client-supplied `role`, `active`, `status`, `verified`, `verifiedAt`, `verifiedBy`, or approval fields without server-enforced authorization.
3. Ensure public reads cannot retrieve unapproved listings or private document metadata.
4. Ensure enquiry records containing phone/email are not publicly readable.
5. Restrict owner/agent updates to an explicit allowlist of fields; prevent them from changing moderation or verification fields.
6. Restrict deletion and verification to authorized admins.
7. Confirm agent access is limited to assigned records; do not infer assignment access merely from being an approved agent.
8. Check that queries used by the client are compatible with the rules. Firestore rules are not filters.

## Migration note

The standalone `admin.html` and `agent.html` pages still use browser localStorage for moderation and agent credentials. The main `index.html` contains separate Firebase-backed workflows. These pages should not be treated as secure production dashboards until migrated and tested.

## Not changed

No Firestore rules were edited or published. No live records were read or changed by this source inventory. No HTML or JavaScript was modified.
