# Phase 98 — Legacy Agent Portal LocalStorage Registration, Login & Password Persistence Review

**Date:** 2026-12-25  
**File:** agent.html  
**Reviewed source SHA:** 23e8e814677a63fcd7e0d474efca9aff836d24a4  
**Type:** Static security review / migration plan  
**Code changes:** None in this phase; no live agent records accessed.

## Findings

### 1. Registration is browser-local
- `handleSignup(e)` reads `jlb_agents_db` from localStorage.
- New agent record is saved under the supplied phone number in that local object.
- Registration also writes the full new agent object to `current_jlb_agent`.

### 2. Password stored in plaintext
- New record includes `password: pass`.
- Full agent object, including password, is serialized to localStorage.
- Browser localStorage is readable and editable by page scripts and by anyone with access to the browser profile/devtools. It is not a secure credential store.

### 3. Login is client-side comparison
- `handleLogin(e)` loads the local agent database and compares `agent.password !== pass`.
- No server-side identity verification or Firebase Auth sign-in is performed in this flow.
- An attacker can modify local records or bypass client-side checks; UI login is not a trusted access-control boundary.

### 4. Session restoration trusts localStorage
- `window.onload` reads `current_jlb_agent` and directly calls `showDashboard(currentAgent)`.
- No token/session validation or server-side role/approval check is performed before rendering the dashboard.

### 5. Profile update can change stored password
- `saveAgentProfile(e)` updates the local agent object.
- A new profile password is assigned to `currentAgent.password` and saved back into `jlb_agents_db` and `current_jlb_agent`, again in plaintext.
- Logout removes only `current_jlb_agent`; persistent `jlb_agents_db` remains in the browser.

## Risk summary

This page is a local demo/prototype authentication model, not production-grade agent identity, password management, or authorization. LocalStorage-based login cannot safely prove an agent's identity or approval status.

## Recommended migration

1. Use Firebase Authentication (phone OTP or a supported verified sign-in flow) for identity; never store passwords in localStorage.
2. Store agent profile and approval state in Firestore under authenticated UID, not as a trusted phone-keyed local database.
3. Require server-enforced Firestore Rules for owner/admin review and agent self-service; prevent self-approval and role escalation.
4. Restore sessions from Firebase Auth state and validate profile/approval before showing protected features.
5. Remove password fields from profile editing; use Firebase Auth password/credential reset mechanisms if email/password auth is retained.
6. Treat existing localStorage records as untrusted migration input; do not import passwords or accept local approval flags as authoritative.
7. Test with Firebase Emulator and staging accounts before release; document recovery and migration for existing agents.

## Scope and limitations

This is a source-code review only. No browser execution, live Firebase access, credential testing, or agent record inspection was performed. No code was changed because a partial client-only patch would not correct the underlying authentication and authorization design.

## Next phase

**Phase 99 — Legacy Agent Portal Inline Event Handlers & Profile Data Flow Audit**
