# Phase 113 — Firebase Agent Registration Failure Recovery & Partial Account Cleanup Review

## Scope
Reviewed and hardened the Agent registration flow in `index.html` for failures after Firebase Authentication account creation.

## Change
- Track the Firebase Auth user immediately after successful account creation.
- If a later Firestore profile write or verification-email step fails, attempt to sign out and show a recovery-specific message.
- Clear the registration password fields in this partial-success failure path.
- Tell the user not to repeat registration; use the same account to login/resend verification or ask Admin to check the Agent profile.
- Do not automatically delete the newly created Auth account: deletion could be destructive and remove a recoverable identity/profile.

## Verification
- Source was fetched before edit and updated through GitHub Contents API.
- Follow-up fetch will verify the committed source and report.
- No live Firebase Auth/Firestore/email integration test was run. Console settings, deployed Firestore Rules, and actual email delivery remain unverified.

## Commit
2c51859200c2836252084a7432ecd82b25e0a57c
