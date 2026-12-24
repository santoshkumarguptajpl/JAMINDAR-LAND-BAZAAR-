# Phase 37 — Redaction-Induced Schema Coverage Gaps

Date: 2026-12-24  
Branch: `security/agent-firebase-auth-migration`

## Finding

The local fixture inventory stops recursion below any field key classified as sensitive or unsafe. This is an intentional privacy control: nested keys under these parents are not emitted, counted, or type-profiled.

## Consequence

A report may understate the complete schema tree. For example, a sensitive parent containing multiple nested fields will appear only as the parent-level type and occurrence. The report cannot be used as proof that nested fields do not exist or that migration mapping is complete.

## Required interpretation

- Treat redacted-parent descendants as **unknown / not inventoried**, not absent.
- Do not use fixture output as evidence of live Firestore collection/subcollection coverage.
- Any migration readiness checklist must explicitly record this blind spot.
- Do not weaken redaction or recursively inspect sensitive live data merely to improve coverage. If a complete approved schema inventory is needed, design a separate least-privilege metadata-only procedure with owner approval, reviewed output controls, and no personal document values.

## Scope

Documentation only. No tool behavior, Firebase access, production Rules, production data, or website deployment changed.

Production migration remains NO-GO.
