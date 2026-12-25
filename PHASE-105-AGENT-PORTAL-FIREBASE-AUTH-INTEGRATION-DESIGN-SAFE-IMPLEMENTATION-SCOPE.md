# Phase 105 — Agent Portal Firebase Auth Integration Design & Safe Implementation Scope

## उद्देश्य
Agent Portal (`agent.html`) को legacy browser-local login से Firebase Authentication + Firestore UID-bound profile model की ओर ले जाने की सुरक्षित योजना तय करना। इस चरण में architecture और implementation gates दर्ज हैं; live login migration या production rules deploy नहीं किए गए।

## वर्तमान repository snapshot
- `agent.html` SHA: `1741c1acb921a33dd32845a543fbaa74f3e88604`
- `agent.html` अभी `jlb_agents_db` में agent records/password और `current_jlb_agent` में password-free session snapshot रखता है। Login/signup/profile/logout local JavaScript handlers से चलते हैं।
- `index.html` में Firebase compat SDK 9.23.0, project config, Auth और Firestore initialization मौजूद है।
- Project ID: `jamindar-land-bazaar`; config values public web client configuration हैं, server credentials नहीं। फिर भी config reuse से पहले Firebase Console में सही project और enabled providers confirm करें।
- Agent Portal में अभी Firebase SDK/init नहीं है।

## प्रस्तावित लक्ष्य architecture
1. Agent signup/login/logout/password-reset Firebase Auth Email/Password से करें। यदि UX मोबाइल नंबर + पासवर्ड ही रखना है, तो verified email/phone mapping और supported sign-in method पहले तय करें; client-side phone-to-email lookup को authentication authority न मानें।
2. Auth success के बाद profile को `agents/{uid}` document में रखें। Document ID हमेशा Auth UID हो; client से मनचाहा UID/role set स्वीकार न करें।
3. Profile fields: displayName, phone, email, district, block, bio, status (pending/approved/rejected/suspended), createdAt, updatedAt. Password कभी Firestore/localStorage profile में न रखें।
4. Signup पर status `pending`; agent permissions केवल trusted admin workflow से `approved` हों। Client UI में status छिपाना security नहीं है—Firestore Rules हर read/write पर enforce करें।
5. Auth state listener से page reload/session restore; logout में Firebase signOut और UI/profile state clear करें। Legacy `current_jlb_agent` को auth source न मानें।
6. Password reset Firebase Auth email flow से; custom OTP/password handling या client-stored credentials नहीं।
7. Legacy localStorage records untrusted हैं। Password सहित records का bulk migration न करें। User identity को Firebase Auth से पुनः verify करके profile onboarding कराएँ; पुराने local records को migration के दौरान authoritative न मानें।

## Implementation से पहले आवश्यक gates
- Firebase Console में Email/Password provider enabled और Authorized Domains में production domain + test/staging domain confirm हों।
- Firestore Rules में `agents/{uid}` read/write UID-scoped हों; agent स्वयं `status`, `role`, approval flags या UID नहीं बदल सके।
- Admin approval का trusted path स्पष्ट हो। Static client-only admin secret/role toggle सुरक्षित authorization नहीं है।
- Existing collection/schema, duplicate phone/email policy, account recovery और privacy/data retention decisions confirm हों।
- Firebase Auth + Firestore integration के लिए test/staging project या rollback commit उपलब्ध हो।

## Suggested staged code work
- 105: design + readiness gates (यह report; code migration नहीं)।
- 106: `agent.html` में Firebase compat SDK/init integration, config reuse and initialization guard; existing local login UI को अभी intact रखते हुए safe scaffolding।
- 107: Firebase Auth signup/login/logout/reset flows, error mapping, auth-state handling।
- 108: UID-bound profile read/create/update + validation, no password fields।
- 109: pending/approved status UX and Rules alignment review।
- 110: legacy session/storage retirement and migration notices।
- 111: manual QA checklist, staging tests, security regression review।

## Acceptance / QA checklist
- Fresh signup creates Auth user and exactly one `agents/{uid}` profile; status is pending.
- Invalid credentials, duplicate account, offline, provider-disabled and permission-denied errors are handled without exposing internal data.
- Reload restores only Firebase Auth session; localStorage edits cannot impersonate an agent.
- Agent cannot self-approve, change role/status, read another UID profile, or edit protected fields.
- Profile edits preserve UID, status and approval metadata; password is absent from browser profile storage and Firestore.
- Reset email and logout work; revoked/suspended profile is blocked by server rules, not just hidden UI.
- Browser/mobile tests and Firebase Rules emulator/staging checks pass before production rollout.

## Scope / caveat
This report does not prove Firebase Console provider settings or deployed Firestore Rules, and no browser/staging test was performed. Do not treat the migration as production-ready until the gates and QA checklist are verified.
