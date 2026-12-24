# Phase 13 — Mapper Hardening Follow-up: Validation Limits & Safe Diagnostics

**Scope:** Local fixture migration mapper only. No Firebase access, production export, writes, Rules publication, or deployment.

## Review note
Phase 12 adds primitive field validation and rejects structured values in allowlisted fields. This follow-up defines conservative bounds and safe diagnostic requirements for future hardening.

## Requirements
- [ ] Set explicit per-field max lengths instead of one broad string limit.
- [ ] Validate enum fields such as category, status, approvalStatus, verificationStatus, classType, areaUnit, furnishing, parking, and rental type against the current reviewed schema.
- [ ] Validate date fields using a documented accepted format; do not silently accept arbitrary strings.
- [ ] Validate image URLs with a narrow scheme/host policy or store vetted image IDs; reject javascript:, data:, local file paths, and untrusted private-document URLs.
- [ ] Bound fixture record count and output size to avoid accidental memory/log flooding.
- [ ] Ensure diagnostic output never includes source values, paths containing secrets, or complete records.
- [ ] Keep manual-review reason codes stable and machine-readable.
- [ ] Add tests for invalid enum/date/URL, oversized arrays/strings, and large fixtures.

## Operational boundary
The mapper remains a fixture-only validation scaffold. These requirements do not constitute production migration authorization. Any future production use requires schema review, backup/restore proof, reconciliation, rollback planning, and explicit approval.
