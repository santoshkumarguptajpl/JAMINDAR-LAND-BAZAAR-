# Phase 20 — Logical Field Coverage & CLI Privacy Hardening

**Status:** Implemented on the security branch; CI verification pending.  
**Scope:** Local synthetic fixture inventory only. No live Firebase connection, credentials, production data, rules deployment, or database writes.

## Changes
- Added `logicalFieldSummary`, consolidating type variants by logical field path.
- Reports record-level presence and missing counts across all observed types, avoiding false "missing" results when the field exists under another type.
- Reports null-bearing record counts and per-type occurrence/record distributions.
- Uses record-index sets so a field appearing multiple times inside arrays counts as present only once per record, while occurrence counts remain available.
- Added mixed-type, null, missing, nested-array and command-line privacy tests using synthetic values.
- CLI test checks stdout does not disclose fixture values or unsafe collection path text.

## Interpretation & limitations
- This is still a local fixture schema-shape tool, not a remote Firebase inventory or complete migration coverage proof.
- Sensitive field-name redaction is heuristic and cannot identify secrets stored under innocuous field names; never feed real customer, seller, agent, or property documents into fixtures.
- Collection/path metadata is conservative and redacted when it fails the safe grammar.

## Verification
- Unit and CLI tests are included in the existing `test:inventory-fixture` workflow step.
- GitHub Actions result must be checked separately; this document does not claim a passing CI run.

## Decision
**NO-GO for remote inventory or production migration.** Further work requires validated collection coverage, reviewed access controls, approved read-only remote inventory, backup/rollback plans, and explicit production authorization.
