const assert = require('node:assert/strict');
const { REQUIRED_GATES, validEvidence, validateRegister } = require('../scripts/migration-gate-validate');
const evidence = () => ({ status:'VERIFIED_LIVE', reviewer:'authorized-reviewer', reviewedAt:'2026-12-25T06:00:00Z', evidenceRef:'sanitized-review-artifact-001', approvedScope:true });
function readyRegister() {
  return {
    mode:'REVIEW_REGISTER', redactedBranches:0, unknownBranches:0, outOfScopeBranches:0,
    collections:[{required:true,redactedBranches:0,unknownBranches:0,schemaVariantsReviewed:true,evidence:evidence()}],
    gates:Object.fromEntries(REQUIRED_GATES.map(key=>[key,evidence()]))
  };
}
describe('Phase 40 migration gate register validator', () => {
  it('accepts only fully evidenced register as GO-CANDIDATE, not production GO', () => {
    const result=validateRegister(readyRegister());
    assert.equal(result.decision,'GO-CANDIDATE');
    assert.equal(result.blockerCount,0);
    assert.ok(!JSON.stringify(result).includes('production-ready'));
  });
  it('blocks missing gate evidence', () => {
    const r=readyRegister(); delete r.gates.backupRestore;
    assert.ok(validateRegister(r).blockers.includes('gate-unverified-backupRestore'));
  });
  it('blocks unknown and redacted schema branches', () => {
    const r=readyRegister(); r.collections[0].unknownBranches=1; r.redactedBranches=1;
    const result=validateRegister(r);
    assert.equal(result.decision,'NO-GO');
    assert.ok(result.blockers.includes('collection-unknown-branches-0'));
    assert.ok(result.blockers.includes('register-redacted-branches-present'));
  });
  it('blocks evidence without reviewer, ISO date, reference, or approved scope', () => {
    for (const field of ['reviewer','reviewedAt','evidenceRef','approvedScope']) {
      const r=readyRegister(); r.gates.rulesReview[field]= field==='approvedScope' ? false : '';
      assert.ok(validateRegister(r).blockers.includes('gate-unverified-rulesReview'));
    }
  });
  it('blocks status other than VERIFIED_LIVE', () => {
    const r=readyRegister(); r.gates.ownerApproval.status='UNKNOWN';
    assert.ok(validateRegister(r).blockers.includes('gate-unverified-ownerApproval'));
  });
  it('requires collection schema variant review and evidence', () => {
    const r=readyRegister(); r.collections[0].schemaVariantsReviewed=false; r.collections[0].evidence.status='UNKNOWN';
    const result=validateRegister(r);
    assert.ok(result.blockers.includes('collection-schema-variants-unreviewed-0'));
    assert.ok(result.blockers.includes('collection-evidence-unverified-0'));
  });
  it('blocks missing or invalid register structure without throwing', () => {
    assert.equal(validateRegister(null).decision,'NO-GO');
    assert.ok(validateRegister({mode:'REVIEW_REGISTER'}).blockers.includes('collection-evidence-missing'));
  });
  it('evidence helper rejects incomplete evidence', () => {
    assert.equal(validEvidence({status:'VERIFIED_LIVE'}),false);
    assert.equal(validEvidence(evidence()),true);
  });
});
