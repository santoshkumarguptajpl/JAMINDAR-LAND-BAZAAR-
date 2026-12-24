# Phase 27 — Rejection Diagnostic Privacy Tests

**Status:** Test-only change on security branch; CI verification pending.  
**Scope:** Local synthetic fixture CLI.

## Purpose
Confirm malformed fixture rejection messages remain generic and do not echo raw record values or local fixture paths.

## Added test
A synthetic CLI case passes a scalar record containing a sentinel secret and a private-looking temporary filename. It asserts:
- the command rejects the malformed record with the expected generic validation message;
- stdout and stderr do not contain the sentinel;
- stdout and stderr do not contain the temporary path or filename.

## Limits
This tests the expected validation failure path only. It does not establish that every operating-system exception or runtime diagnostic is private under every environment. Use synthetic fixtures and avoid placing real personal or property data in local test files.

No Firebase connection, credentials, production data, Firestore writes, Rules publishing, or website deployment was performed.
