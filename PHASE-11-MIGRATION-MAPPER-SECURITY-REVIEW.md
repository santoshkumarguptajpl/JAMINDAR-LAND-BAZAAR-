# Phase 11 — Fixture Migration Mapper Security Review

**Reviewed file:** `scripts/migration-dry-run.js`  
**Review type:** Static source review and fixture-only boundary assessment  
**Status:** Findings documented; mapper is not approved for production migration.

## Positive controls observed
- Input is a local JSON fixture path; no Firebase SDK, network client, or database write path is present.
- Output reports counts and record outcomes rather than dumping full source records.
- Public projection uses named top-level allowlists.
- Invalid JSON and unexpected fixture shape are rejected.
- Sensitive and unknown top-level keys are counted, not printed.

## Findings / residual risks

### F11-01 — Nested values are copied without recursive validation (Medium / must fix before real migration)
The allowlist is top-level. If an allowed field contains an object or array (for example `images`, `imageUrls`, or any future schema field), nested unexpected keys or private URLs could pass through in the projection. The current top-level sensitive-key check does not inspect nested structures.

**Remediation:** Define field-specific value schemas. Permit scalar values or validated arrays of expected scalar types only; recursively reject unknown keys in structured fields. Add fixtures with nested phone/email, private document URLs, and arbitrary object payloads.

### F11-02 — Schema/field types are not validated (Medium)
A field such as `price`, `area`, `status`, or `verified` can contain an unexpected object/string type and still be counted as ready.

**Remediation:** Add per-field type, range, enum, and length checks. Invalid values must route to manual review, not be treated as migration-ready.

### F11-03 — Duplicate record IDs are not detected (Medium)
Two records with the same ID can both be marked ready, making migration overwrite/merge behavior ambiguous.

**Remediation:** Add fixture-wide duplicate ID detection and report only the duplicate count/indexes, not record contents.

### F11-04 — Public projection readiness is not full migration readiness (High / scope limitation)
The mapper only emits a public projection summary and does not establish private-document migration, ownership linkage, access control, complete collection coverage, or source/target reconciliation.

**Remediation:** Keep current result labeled fixture-only/public-projection review. Design separate, reviewed mapping specs for private records and relationship integrity before any production operation.

## Required fixture cases
- Nested object/array containing sensitive keys or private URLs inside an allowlisted field.
- Wrong data types for each public field.
- Duplicate IDs and whitespace-only IDs.
- Oversized strings/arrays and malformed image URL values.
- Property and rental fixture variants with missing optional and required fields.
- Unknown fields and known sensitive fields at top-level and nested levels.

## Decision
**NO-GO for production migration.** Continue only with local fixture tests and code hardening. Production export, Firebase reads/writes, Rules publication, and production deployment remain outside scope and require separate explicit approval.
