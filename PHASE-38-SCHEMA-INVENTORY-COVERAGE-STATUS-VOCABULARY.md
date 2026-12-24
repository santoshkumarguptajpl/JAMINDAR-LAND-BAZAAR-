# Phase 38 — Schema Inventory Coverage Status Vocabulary

Date: 2026-12-24  
Branch: `security/agent-firebase-auth-migration`

## Purpose

Prevent a privacy-limited fixture report from being mistaken for a complete schema inventory. Every collection, field path, and nested branch considered in a migration review should have an explicit evidence status.

## Status definitions

| Status | Meaning | Permitted conclusion |
|---|---|---|
| `OBSERVED` | Field/path was actually present in the reviewed synthetic fixture or approved metadata result | Evidence of presence only in that reviewed source and scope |
| `NOT_OBSERVED_IN_SCOPE` | Field/path was not found in the specific reviewed sample/scope | No claim of global or live absence |
| `REDACTED` | Privacy control intentionally hid a key, path, or descendant structure | Descendants remain unknown; not evidence of absence |
| `UNKNOWN` | Source, coverage, or evidence is incomplete or ambiguous | Cannot use as migration mapping proof |
| `NOT_APPLICABLE` | Reviewer documented why a mapping/check does not apply | Requires rationale and reviewer |
| `VERIFIED_LIVE` | Owner-approved, scoped, privacy-reviewed live metadata evidence exists and has been checked | Only valid for exact project, collection, time, and scope documented |

## Rules for review and reporting

1. Never translate `REDACTED`, `UNKNOWN`, or `NOT_OBSERVED_IN_SCOPE` into “field absent”.
2. Synthetic fixture evidence must be labeled synthetic; it cannot receive `VERIFIED_LIVE`.
3. `VERIFIED_LIVE` must cite a controlled evidence record and scope; do not include raw document values, user identifiers, credentials, or unredacted logs in the repository.
4. A collection/subcollection coverage percentage must exclude unknown/redacted branches from “verified covered” counts and separately report them as unresolved.
5. A production migration gate fails if any required collection, nested branch, Auth profile, Storage metadata, or mapping remains unknown/redacted.
6. The status vocabulary does not authorize live access, data extraction, Rules deployment, migration, or production writes.

## Current gate

Current source-only and synthetic-fixture evidence is partial. Live coverage remains unverified; production migration remains NO-GO.

## Scope

Documentation only. No code, live Firebase, production data, Rules, or website deployment changed.
