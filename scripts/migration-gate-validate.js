#!/usr/bin/env node
'use strict';
// Phase 40: local JSON evidence-register validator. No Firebase/network/production writes.
const fs = require('node:fs');
const path = require('node:path');
const REQUIRED_GATES = [
  'firestoreSchemaCoverage','authCoverage','storageCoverage','mappingReview',
  'privacyReview','backupRestore','rollback','rulesReview','ownerApproval'
];
const APPROVED_STATUS = 'VERIFIED_LIVE';
function validEvidence(item) {
  return item && item.status === APPROVED_STATUS &&
    typeof item.reviewer === 'string' && item.reviewer.trim().length > 0 &&
    typeof item.reviewedAt === 'string' && /^\\d{4}-\\d{2}-\\d{2}T/.test(item.reviewedAt) &&
    typeof item.evidenceRef === 'string' && item.evidenceRef.trim().length > 0 &&
    item.approvedScope === true;
}
function validateRegister(register) {
  const blockers = [];
  if (!register || typeof register !== 'object' || Array.isArray(register)) return { decision:'NO-GO', blockers:['register-shape-invalid'] };
  if (register.mode !== 'REVIEW_REGISTER') blockers.push('mode-not-review-register');
  if (!Array.isArray(register.collections) || register.collections.length === 0) blockers.push('collection-evidence-missing');
  else register.collections.forEach((entry, i) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) { blockers.push('collection-entry-invalid-'+i); return; }
    if (!entry.required || !validEvidence(entry.evidence)) blockers.push('collection-evidence-unverified-'+i);
    if (entry.redactedBranches !== 0) blockers.push('collection-redacted-branches-'+i);
    if (entry.unknownBranches !== 0) blockers.push('collection-unknown-branches-'+i);
    if (entry.schemaVariantsReviewed !== true) blockers.push('collection-schema-variants-unreviewed-'+i);
  });
  if (!register.gates || typeof register.gates !== 'object' || Array.isArray(register.gates)) blockers.push('gate-evidence-missing');
  else REQUIRED_GATES.forEach(key => { if (!validEvidence(register.gates[key])) blockers.push('gate-unverified-'+key); });
  if (register.redactedBranches !== 0) blockers.push('register-redacted-branches-present');
  if (register.unknownBranches !== 0) blockers.push('register-unknown-branches-present');
  if (register.outOfScopeBranches !== 0) blockers.push('register-out-of-scope-branches-present');
  return { decision: blockers.length ? 'NO-GO' : 'GO-CANDIDATE', blockerCount:blockers.length, blockers };
}
function main() {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node scripts/migration-gate-validate.js <review-register.json>'); process.exitCode=2; return; }
  try {
    const resolved = path.resolve(file);
    if (fs.statSync(resolved).size > 1024*1024) throw new Error('register-size-limit');
    const result = validateRegister(JSON.parse(fs.readFileSync(resolved,'utf8')));
    console.log(JSON.stringify(result,null,2));
    if (result.decision !== 'GO-CANDIDATE') process.exitCode=1;
  } catch { console.error('Register rejected: invalid input or unreadable file.'); process.exitCode=2; }
}
module.exports = { REQUIRED_GATES, validEvidence, validateRegister };
if (require.main === module) main();
