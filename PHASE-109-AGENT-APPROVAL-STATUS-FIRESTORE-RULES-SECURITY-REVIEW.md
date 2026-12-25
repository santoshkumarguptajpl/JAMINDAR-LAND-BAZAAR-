# Phase 109 — Agent Approval Status & Firestore Rules Security Review

## Repository findings (current main/index.html)
- Agent registration creates `agents/{uid}` with `role: "agent"`, `active: false`, `status: "pending"`, and verified-email flow.
- Agent login checks Firebase Auth email verification and profile fields `active === true` and `status === "approved"`.
- Property/rental submission code also checks the agent profile's approved/active state before allowing Agent submissions.
- Admin dashboard reads agent documents and updates `status` and `active` using Firestore client SDK.
- `requireActiveAdmin()` checks signed-in, verified Auth user and active Owner profile. This is client-side gating; the Rules must independently enforce that only a trusted admin can change agent approval fields.
- Repository lookup for `firestore.rules` returned NOT_FOUND. Rules file was not located at repository root in this check; this does not prove no deployed Rules exist in Firebase Console.

## Security concern
If deployed Firestore Rules allow broad writes to `agents/{uid}`, a user may attempt direct SDK/API writes to self-approve or modify another agent profile, bypassing UI checks. Client-side checks and hidden buttons are not authorization controls.

## Required Rules policy (conceptual; adapt to the actual existing rules and collections)
- Require authentication for private agent profile operations.
- For an agent's own profile: `request.auth.uid == uid`.
- Permit only approved profile fields to be edited; reject changes to `role`, `active`, `status`, `createdAt`, approval/rejection metadata and UID.
- Self-registration create must bind `uid` to Auth UID and force `role == "agent"`, `active == false`, `status == "pending"`; validate required field types and size.
- Agent reads must be limited to their own profile unless a trusted admin authorization is present.
- Admin approval/update must require a trusted authorization source (custom claims set by a trusted server/Admin SDK, or a carefully secured admin document rule). Do not rely only on a client-side owner check.
- Public property/rental reads and writes must retain existing least-privilege constraints; avoid replacing the entire Rules file with a narrow agent-only sample.

## Safe next actions
1. Locate and review the exact deployed/current Firestore Rules and test against every collection before changing them.
2. Verify owner/admin claim provisioning and revocation in a trusted environment.
3. Add Rules emulator tests: unauthenticated create/read, self-profile read, cross-UID read/write, self-approval, role escalation, approved admin update, and property/rental permission scenarios.
4. Review agent approval action in admin UI for safe status transitions and audit metadata, but keep Rules as final enforcement.
5. Do not deploy permissive Rules or overwrite unknown existing Rules with a template.

## Scope / verification
- Phase is a source review and security requirements report; no Rules were changed because the repository root Rules file was not found and deployed Rules were not available for inspection.
- No Firebase Console, Rules emulator, browser or production permission test was run.
- Auth/profile checks found in `index.html` are application logic; secure authorization remains unverified until exact Rules and trusted admin setup are reviewed.
