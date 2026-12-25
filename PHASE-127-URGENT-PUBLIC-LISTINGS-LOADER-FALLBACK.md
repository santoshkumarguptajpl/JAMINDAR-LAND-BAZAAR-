# Urgent Phase 127 — Public Listings Loader Timeout Fallback

## Incident
The homepage property grid can remain on its spinner if the public Firestore listener never returns its first snapshot (for example, network failure or a blocked/permission-denied request).

## Fix
- Added a 10-second first-snapshot timeout for the public listings listener.
- If no grid data was rendered by then, the page renders its existing example/demo listings instead of leaving the spinner indefinitely.
- Shows a clear warning that Firebase land data did not arrive and advises checking network/Firestore access.
- Clears the timeout when Firestore sends a snapshot or an error.
- Marks the home grid as rendered so the timeout does not overwrite successful live results.
- Existing land data in Firestore is not deleted or modified by this UI fallback.

## Admin and Agent
The main `index.html` already contains Firebase Admin and Agent authentication/dashboard flows. This patch does not bypass authentication or grant roles. A successful dashboard login still requires a verified account and the proper active Admin/approved Agent document in Firestore. Live credential testing is needed to diagnose account-specific access.

## Verification
- Committed source to GitHub main and fetched the latest file to verify the timeout, callback clear, fallback warning, and grid-render marker.
- No live browser or Firebase production test was performed.

## Code commit
`4b6ca0b8c817af6bbc27585a6fe084674bb7e557`
