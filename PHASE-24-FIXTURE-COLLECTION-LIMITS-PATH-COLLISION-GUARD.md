# Phase 24 — Fixture Collection Limits & Path-Collision Guard

**Status:** Implemented on security branch; CI verification pending.  
**Scope:** Local synthetic fixture inventory only.

## Changes
- Added a hard maximum of 500 collection entries per fixture, complementing existing file-size, record-count, nesting-depth, and field-summary limits.
- Rejects duplicate sanitized collection paths rather than merging or silently overwriting summary rows.
- Detects collisions after sanitization too: distinct unsafe paths that both redact to the same placeholder are rejected.
- Invalid collection entries must be plain objects, not arrays.

## Tests
- Duplicate normal paths rejected.
- Different unsafe paths that normalize to the same redacted label rejected.
- Fixture collection count above the configured limit rejected.

## Safety boundary
This is defense-in-depth for local synthetic JSON only. It does not connect to Firebase, access credentials, read live data, write Firestore, publish Rules, or deploy the website. Limits and path checks do not establish production inventory completeness or data safety.

## Verification
The GitHub Actions workflow must complete successfully for the latest code/test commits before tests are described as passing.
