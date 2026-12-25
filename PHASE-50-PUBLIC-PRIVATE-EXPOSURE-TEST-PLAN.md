# Phase 50 — Public/Private Listing Data Exposure Tests

Date: 2026-12-25
Branch: `security/agent-firebase-auth-migration`
Status: Test design and synthetic fixture plan only. No production Rules change or live data access.

## Objective
Prevent approved public property/rental documents from exposing private seller/owner/agent contact data, land identifiers, identity documents, internal notes, or unreviewed fields to anonymous readers.

## Risk observed in branch draft
The current `firestore.rules` draft permits anonymous reads of approved documents in `properties/{propertyId}` and `rentals/{rentalId}`. Its create allowlists include fields such as seller/contact names and phones, property khata/plot, address, and document arrays. Approval status alone does not make those fields safe for public access. These are static-source observations; no deployed Rules state is known.

## Recommended data boundary
- Public listing projection: only reviewed display fields, coarse location, area/rate, approved status, and explicitly approved image URLs.
- Private owner/seller record: phone/email, exact address, khata/plot or parcel references, identity/legal documents, consent records, internal notes, assigned agent/admin details.
- Enquiries: private by default; access limited to the submitting user where identity linkage is safely implemented and trusted admins.
- Storage: identity/legal files must be private; public property photos require a separately reviewed path and content policy.
- Never rely on client-side hiding of sensitive fields. Firestore document reads return the whole document; use separate documents or server-controlled projection.

## Synthetic test matrix

| Test ID | Fixture scenario | Expected result |
|---|---|---|
| PUB-01 | Anonymous reads approved public projection | Allow |
| PUB-02 | Anonymous reads pending/unapproved projection | Deny |
| PUB-03 | Public projection includes sellerPhone/contactPhone | Reject create/update or ensure field is absent from public document |
| PUB-04 | Public projection includes email, exact address, khata/plot, document URLs, internal notes | Reject or keep in private record |
| PUB-05 | Public projection has unknown extra key | Reject by exact allowlist |
| PUB-06 | Public listing status changed to approved by non-admin | Deny |
| PUB-07 | Approved projection query returns only public documents and no private join/link payload | Allow only if query and structure are verified |
| PRIV-01 | Owner reads own private record | Allow after trusted ownership linkage |
| PRIV-02 | Owner reads another owner's private record | Deny |
| PRIV-03 | Assigned approved agent reads assigned private record | Allow only within documented assignment scope |
| PRIV-04 | Unassigned agent reads private record | Deny |
| PRIV-05 | Anonymous reads private record or private Storage file | Deny |
| PRIV-06 | Active trusted admin reads private record | Allow, audited by the surrounding system |
| PRIV-07 | Inactive or spoofed admin reads private record | Deny |
| STORAGE-01 | Public upload attempts to private document path | Deny |
| STORAGE-02 | Unapproved file path or unexpected content class | Deny |
| STORAGE-03 | Approved public image path access | Allow only reviewed public image class |

## Implementation cautions
- Existing UI may currently expect contact fields in the listing document. Do not split/migrate live records until the exact UI routes, schema variants, backend behavior and rollback plan are mapped.
- Rules cannot redact individual fields from a document read. A separate public projection is required for true field-level exposure control.
- Avoid broad `allow read` rules on mixed public/private documents or Storage paths.
- Add tests for list/query behavior, create, update, delete, role escalation, status transitions, and unexpected fields.
- Test with synthetic fixture values only. Do not commit real property or user records.

## Gate status
This is a test plan, not an implementation or completed test report. **Production NO-GO / NOT READY.** A reviewed public/private schema, passing emulator tests, route compatibility review, Storage policy review, backup/restore and rollback evidence, and explicit owner approval remain required before any production action.
