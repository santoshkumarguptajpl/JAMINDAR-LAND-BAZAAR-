# Phase 28 — Fixture Inventory Privacy Limitations & Safe Use

**Status:** Documentation-only review on security branch.  
**Scope:** Local synthetic fixture inventory tool. No live data scan.

## What the tool is designed to emit
- Aggregate record counts and field occurrence/presence/type metadata.
- Sanitized field paths and collection labels.
- Explicit flags showing local fixture mode and zero writes.
- No direct record values by design.

## Known privacy and completeness limitations
1. Sensitive-field detection is heuristic. An unusual key such as `x1`, `value`, `payload`, or a domain-specific alias could contain personal information without matching the redaction pattern.
2. A field path can itself reveal business structure or a private workflow even when values are absent.
3. Counts and schema distributions may disclose operational information in small or sensitive collections.
4. The tool cannot infer whether innocuous strings, IDs, URLs, coordinates, or nested blobs contain sensitive data.
5. Fixture schema is not proof of live Firestore schema, collection coverage, security-rule correctness, or migration readiness.
6. Local file names, terminal history, editor backups, and OS-level diagnostics are outside the report serializer's privacy guarantees.
7. The local CLI has bounded input size/count/depth, but these limits are not a substitute for reviewing the source fixture before use.

## Safe-use checklist
- Generate fixtures from synthetic examples only; do not copy/paste live customer, agent, seller, buyer, or property documents.
- Avoid realistic phone numbers, email addresses, addresses, IDs, tokens, URLs, precise coordinates, or document links—even in test values.
- Inspect fixture keys and collection labels for sensitive business metadata before running the tool.
- Keep generated summaries local and access-controlled; do not commit actual inventory reports.
- Treat any report as potentially sensitive metadata and review before sharing.
- If a test uses a sentinel secret, verify it is absent from stdout/stderr and remove temporary fixture files.

## Current decision
The fixture inventory is a local schema-shape aid only. It is not approved for live Firebase data. Remote inventory, migration, Rules publishing, and production deployment remain separate actions requiring explicit approval and reviewed plans.
