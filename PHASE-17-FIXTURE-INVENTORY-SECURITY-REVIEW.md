# Phase 17 — Fixture Inventory Test Results & Security Hardening Review

**Status:** Review-only findings and tests; no remote Firebase inventory or production changes.  
**Branch:** `security/agent-firebase-auth-migration`  
**Scope:** Phase 16 local JSON fixture inventory tool and its unit tests.

## Current implementation summary
- Reads a caller-supplied local JSON fixture, bounded to 5 MiB.
- Caps each collection at 10,000 records, nesting depth at 12, and summary entries at 5,000.
- Emits field paths, inferred types, occurrence counts, and a sensitive-field occurrence total; never intentionally emits field values.
- Includes explicit `remoteConnection: false` and `writesPerformed: 0` metadata.
- Has no Firebase SDK calls or remote inventory code.

## Existing test coverage
The Phase 16 test file includes six tests covering:
1. schema type/occurrence summaries without record values;
2. sensitive field-name redaction and fixture-value exclusion;
3. nested object handling and private document URL suppression;
4. record-count and nesting limits;
5. local-only output contract;
6. malformed fixture rejection.

**Execution status:** These tests were committed and added to CI, but no Actions run has yet been returned for the Phase 16 workflow commit. Therefore the tests are **not verified as passing** in CI in this review.

## Hardening findings — follow-up required
### P1 — Collection path is emitted without sanitization
The fixture's `collection.path` is copied directly to output. A malicious or accidental path could contain a user identifier or sensitive label. Validate paths against a conservative collection-name grammar or redact sensitive path segments.

### P1 — Sensitive field detection is heuristic
The regular expression catches common labels but cannot guarantee detection of arbitrary aliases or sensitive values stored under innocuous names. Treat the output as potentially sensitive until reviewed; never use real production data as a fixture.

### P2 — Array indexes are represented as object-like paths
Nested arrays can produce numeric path segments and high cardinality. Normalize array paths consistently (e.g. `[]`) and add tests for nested arrays.

### P2 — Missing/null/variant coverage is not yet reported
The current tool reports type occurrence counts but does not calculate per-record missing-field, null, or schema-variant statistics. Add deterministic coverage summaries before claiming inventory completeness.

### P2 — CLI error messages should remain sanitized
Current errors avoid payload logging. Add a CLI test proving malformed input and rejected structures never echo input values or filesystem contents.

## Acceptance status
| Gate | Status |
|---|---|
| Local-only implementation | Implemented |
| No Firebase/network/write code in tool | Implemented by design; source review still needed |
| Sensitive fixture values excluded in unit cases | Covered by tests; CI execution pending |
| Collection path sanitization | Open |
| Missing/null/variant reporting | Open |
| Nested array normalization | Open |
| Remote inventory approval and read-only identity | Not started / requires separate approval |

## Decision
**NO-GO for remote or production inventory.** Continue with local synthetic fixtures only. Do not connect this tool to Firebase, add credentials, publish sanitized real-data output, change live Rules, or migrate production records in this phase.

## Next recommended work
Phase 18: implement collection-path validation/redaction, nested-array path normalization, missing/null/schema-variant summaries, and focused privacy tests. Then trigger and verify CI before marking the local tool hardened.
