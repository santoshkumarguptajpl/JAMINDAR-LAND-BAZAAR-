# Phase 25 — Normalized Field-Path Collision Protection

**Status:** Implemented on security branch; CI verification pending.  
**Scope:** Local synthetic fixture inventory only.

## Risk addressed
A raw field key containing dots or other unsafe characters can normalize to the same report path as a nested ordinary field. If both are summarized under one label, schema counts could merge distinct fields and misrepresent the fixture shape.

## Change
- Tracks the original path owner for each normalized field path while traversing synthetic records.
- Rejects a fixture when different raw paths map to the same normalized output path.
- Error messages are fixed generic text and do not echo raw field keys or values.
- Existing sensitive-key redaction, unsafe-key redaction, and record/collection/field/depth/file-size limits remain in place.

## Tests
- Unsafe dotted key versus an ordinary nested path collision.
- Dotted path that collides with a sensitive-field redaction path.
- Existing nested arrays, type variants, missing/null summaries, unsafe key redaction, and CLI output privacy tests remain in the workflow.

## Safety
No Firebase SDK/network connection, credentials, real customer/property data, database writes, Rules publishing, or website deployment. This is a local fixture hardening measure only and is not proof of live schema completeness.

## Verification
Await GitHub Actions for the latest code and test commits before reporting tests as passing.
