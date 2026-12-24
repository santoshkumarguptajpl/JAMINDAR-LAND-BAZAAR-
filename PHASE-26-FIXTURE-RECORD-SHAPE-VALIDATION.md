# Phase 26 — Fixture Record Shape Validation

**Status:** Implemented on security branch; CI verification pending.  
**Scope:** Local synthetic JSON fixtures only.

## Risk
The inventory walker previously ignored scalar, null, or array values at record root. Such malformed entries could be counted as records while contributing no field paths, potentially making the summary look like a valid schema inventory.

## Change
- Every record entry must be a non-null object and not an array.
- Invalid record shapes are rejected before schema traversal with a generic error.
- Existing size, record, collection, field, nesting, path-sanitization, and collision guards remain active.

## Tests
Synthetic tests verify scalar, null, and array record entries are rejected instead of silently omitted from schema summaries.

## Safety and limits
No Firebase connection, credentials, live records, writes, Rules publishing, or website deployment. JSON fixture validation does not prove live Firestore documents are complete, homogeneous, or safely migratable.

## Verification
GitHub Actions must finish successfully for the latest code and test commits before claiming test pass.
