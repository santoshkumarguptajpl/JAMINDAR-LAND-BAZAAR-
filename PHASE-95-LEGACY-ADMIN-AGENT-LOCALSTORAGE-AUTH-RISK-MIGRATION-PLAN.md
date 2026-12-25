# Phase 95 — Legacy Admin/Agent LocalStorage Authentication Risk Review & Migration Plan

**Date:** 2026-12-25  
**Branch:** main  
**Files reviewed:** `admin.html`, `agent.html`  
**Method:** GitHub source fetch and static review; no app code changed, no live data or credentials accessed, no browser test.

## Confirmed source findings

### Standalone Admin page (`admin.html`)
- Initializes Firebase Firestore client, but the property management list is loaded from browser `localStorage` key `jlb_saved_properties`.
- Approve/reject controls call a local status update routine on the stored array, rather than a verified server-authorized Firestore moderation transaction.
- Tab buttons use inline handlers; this is legacy UI and separate from the Firebase-backed admin flows in `index.html`.
- This page should not be treated as a canonical admin console or production moderation system.

### Standalone Agent page (`agent.html`)
- Registration writes agent profile and password directly to `localStorage` key `jlb_agents_db`.
- Login reads that local record and compares the supplied password in browser JavaScript.
- Current session is stored as full agent object under `current_jlb_agent`; it is restored on page load without server-side authentication.
- Profile save may overwrite the local password and persists the profile/session in localStorage.
- Logout removes only the local session item. The local agent DB remains on that browser.
- LocalStorage can be edited, copied, cleared or inspected by the browser user; this cannot prove identity, approval, role, or permission.

## Risk classification
- **Critical architecture concern for production use:** local browser state is being used as authentication/authorization and moderation source.
- **Privacy concern:** agent profile and password are persisted locally in readable browser storage; users of the same browser/device may inspect them.
- **Data integrity concern:** local approval/status changes do not reliably represent a server-persisted moderated state.
- This is a source-level architecture assessment, not a CVSS score or live exploit validation.

## Migration plan (do not implement without agreed auth/data model)
1. **Containment:** remove production links to legacy Admin/Agent pages or clearly label as demo; never use them to approve listings or hold real agent passwords.
2. **Identity:** use Firebase Authentication (email/password or suitable phone auth) for agent identity; no client-stored plaintext password or locally self-registered trusted role.
3. **Agent application:** create `agents/{uid}` with minimal profile, `status: "pending"`, `active: false`; user can create/read own application only.
4. **Approval:** trusted admin process changes `status`/ `active`; Firestore Rules must prevent self-approval and role escalation.
5. **Profile:** use authenticated Firestore reads/writes with explicit field allowlist and ownership checks; server rules enforce UID equality.
6. **Admin:** replace local property data with Firestore queries; all moderation writes protected by active admin rule or trusted backend. Admin bootstrap stays out-of-band.
7. **Session:** rely on Firebase Auth state; UI/sessionStorage may display role but cannot authorize data access.
8. **Passwords:** use Firebase Auth password reset; never store password in profile documents, localStorage, or Firestore.
9. **Data migration:** do not import local browser records as trusted agents or approved properties. Require re-registration/re-verification or reviewed server-side import.
10. **Testing:** Emulator/test project checks for unauthenticated, owner, pending-agent, approved-agent and admin users, including cross-user access and forbidden role/status writes.
11. **Rollout:** deploy to staging, verify registration/login/profile/admin flows, then switch production navigation and monitor denied requests.

## No changes made
No HTML/JS was edited, no Firebase Rules were changed, and no production data was accessed. This report is a risk review and migration plan.

## Next phase
**Phase 96 — Legacy Admin Page Local-Data Rendering & Status-Change Integrity Review**
