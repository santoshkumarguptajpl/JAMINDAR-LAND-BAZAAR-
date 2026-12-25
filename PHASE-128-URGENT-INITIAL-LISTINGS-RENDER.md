# Urgent Phase 128 — Render Listings Before Firebase Snapshot

## Investigation findings
- The custom domain could not be fetched by the public web inspection tool in this check; therefore the exact live browser-side error and Firebase response cannot be directly confirmed from the domain.
- GitHub source shows public listings depend on a Firestore `properties` listener filtered by `status == "approved"`.
- The timeout fallback exists, but it runs only after 10 seconds. Until then, the page may remain in its initial loading UI if the Firebase callback stalls.
- Admin and Agent access in the main page requires Firebase Email/Password sign-in, verified email, and role documents (`admins/{uid}` active or `agents/{uid}` approved/active). A public page check cannot verify an individual account's role/credentials.

## Immediate source fix
- Call `renderPublicViews()` as soon as the public listener starts.
- Since `getPublicProperties()` falls back to the site's demo listings when no approved Firestore records are yet available, the listing section can render immediately instead of waiting for the first Firebase snapshot.
- Existing timeout and Firestore error fallbacks remain.
- This does not change or delete stored property records.

## Deployment / live verification
- Code committed to GitHub main.
- Production deployment status must be checked separately; this commit is not claimed as live until Vercel shows the exact commit as READY/production.
- Browser Console and Firebase permission/account checks remain necessary to confirm why actual stored property records and panel login fail.

## Code commit
`c3d2daa2af757a6bf8587c699a92de41771cd705`
