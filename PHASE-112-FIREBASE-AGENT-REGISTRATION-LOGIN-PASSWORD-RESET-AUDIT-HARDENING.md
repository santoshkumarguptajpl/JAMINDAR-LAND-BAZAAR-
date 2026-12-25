# Phase 112 — Firebase Agent Registration, Login & Password Reset Flow Audit / Hardening

## Reviewed flow in index.html
- Firebase Email/Password signup, UID-keyed `agents/{uid}` profile creation, verification email, and immediate sign-out.
- Agent login reloads Auth user, requires verified email, existing UID profile, `active === true` and `status === "approved"`.
- Verification resend and Firebase password reset actions are present.
- Agent session restore checks approved/active profile.
- Firestore Rules and deployed Firebase settings remain outside this source review.

## Changes committed
1. Agent registration now validates non-empty name (maximum 100 chars), email shape and maximum 254 chars, 10-digit phone, password match and minimum 6 chars before Firebase account creation.
2. Agent password-reset error response now uses a generic message so the UI does not disclose whether an email is registered; success and error paths show the same user-facing guidance.
3. Email validation regex escaping was checked and corrected in a follow-up commit.

## Commit trail
- Validation/privacy patch: `405cb83ae5c85ea467e4c210d91bb2913423f42a`
- Regex correction: `3525ac260fd426cc48bff5b020f15f7120e6e185`

## Remaining risks / test gates
- Signup currently creates Auth account before Firestore profile write; if profile write or verification email fails, a partially created Auth account may remain. Add recovery/cleanup handling and test permission/network failures.
- Password reset and verification email delivery depend on Firebase Console templates/domains/settings.
- Login approval checks are client-side and must be independently enforced by Firestore Rules and trusted admin authorization.
- Test malformed/long input, duplicate email, weak password, verification resend, reset for existing/non-existing emails, pending/approved/rejected/deactivated agent, Firestore denied write and network failure.
- No live Firebase Console, emulator, browser or production auth test was run.

## Result
- Source hardening and review report committed; repository files re-fetched to verify the changes.
