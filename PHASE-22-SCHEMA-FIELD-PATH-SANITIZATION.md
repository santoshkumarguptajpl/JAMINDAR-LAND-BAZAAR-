# Phase 22 — Schema Field-Path Sanitization

**Status:** Implemented on the security branch; CI pending.  
**Scope:** Local synthetic fixture inventory only.

## Change
Schema keys are now screened before being included in field paths. Sensitive names use the existing sensitive-field redaction marker; keys outside a conservative identifier grammar are replaced with a fixed unsafe-field marker. This prevents raw dotted/slashed keys from creating confusing or colliding normalized paths in reports.

## Tests
Synthetic tests cover dotted and slash-containing keys, verify the unsafe key is not echoed, and preserve normal nested paths.

## Safety
No Firebase network access, credentials, real records, production writes, Rules deployment, or site deployment. Field-name screening is defense-in-depth, not a guarantee that arbitrary values are safe; use only synthetic fixtures.

## Verification
GitHub Actions must finish for the latest commit before tests are called passing.
