# Firestore Security Rules Test Matrix — Phase 1

Repository: `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`
Branch: `feature/secure-auth-phase-1`
Purpose: Safe, repeatable validation before any production Rules change.

## Current evidence / limitation

The repository contains screenshot-based Rules findings and collection inventory documentation, but a complete authoritative copy of the currently deployed Firebase Rules was not available in the repo at the time of this draft. Therefore this is a test matrix, not a certification that the live project is secure. Do not deploy any proposed Rules based on this matrix alone.

## Test identities

Create these only in Firebase Emulator or a separate staging Firebase project:

- Admin A: authenticated; `admins/{uid}` exists with `active: true`.
- Inactive Admin B: authenticated; admin profile has `active: false`.
- Owner A: authenticated; own owner profile.
- Owner B: authenticated; separate owner profile.
- Agent A: authenticated; `status: approved`, `active: true`.
- Pending Agent B: authenticated; `status: pending`, `active: false`.
- Anonymous Visitor: not signed in.

## Required authorization tests

| Collection / action | Expected allowed | Expected denied |
|---|---|---|
| Admin profile read | Admin A; policy-defined self read | Visitor, inactive account if rules require active |
| Admin profile create/update | Trusted bootstrap process or authorized admin only | Self-promote from normal account; owner/agent create admin role |
| Owner profile create | Owner creates own UID with constrained role/status fields | Create another UID; set admin role or privileged active flag |
| Owner profile update | Admin or explicitly allowed own profile fields | Change UID, role, moderation flags, or another user's profile |
| Agent profile create | Own UID with role agent and pending/inactive defaults | Create approved/active agent; create for another UID |
| Agent profile update | Admin or approved allowlisted self-service fields | Self-approve, self-activate, alter role/UID, edit another agent |
| Property create | Admin or authenticated owner/agent under exact schema | Visitor; spoof another seller/agent; create pre-approved or verified listing |
| Property read | Public only approved, non-sensitive listings; owner/admin access as policy defines | Public access to private contact, ID, land papers, drafts belonging to others |
| Property update | Admin moderation; owner/agent only allowed own listing fields | Owner/agent change approval, verification, identity/ownership, or another listing |
| Property approve/reject | Active admin only | Owner, agent, pending agent, visitor, inactive admin |
| Property verify/unverify | Active admin only | Owner, agent, pending agent, visitor, inactive admin |
| Property delete | Active admin or tightly defined owner delete policy | Delete another user's listing or bypass moderation |
| Rental create/update | Same ownership and pending-state invariants as properties | Set approved/verified on create; change owner/agent identity |
| Review create | Validated fields/types, pending status, request-time timestamp | Inject approved status, oversized/unsafe content, invalid rating |
| Review update/delete | Admin only | Reviewer self-approves or edits moderation fields |

## Query compatibility checks

Firestore Rules are not filters. For every client query (public approved listings, owner dashboard, agent dashboard, admin queue), run the exact query under the intended account and confirm it only requests data the Rules allow. A query that could return forbidden documents may fail as a whole.

## Pass criteria

- Every denied write is rejected by Firestore itself, not merely hidden/disabled in the UI.
- Admin privilege depends on trusted Firestore data and cannot be self-created by a normal user.
- Status and verification fields are immutable to non-admins.
- Record ownership cannot be changed by client updates.
- Public listing queries do not expose private seller or document fields.
- No service-account key or server secret is present in client files or Git history.
- Emulator tests are recorded with Rules version, test date, and pass/fail output.

## Safe next step

Obtain the complete currently deployed Firestore Rules text and current property/agent/rental document schemas. Review and test a proposed version in Emulator or staging, back up the existing Rules, and only then request explicit owner approval for production publication.
