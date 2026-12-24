const assert = require('node:assert/strict');
const { mapRecord, PROPERTY_PUBLIC, RENTAL_PUBLIC } = require('../scripts/migration-dry-run');

describe('Phase 9 migration mapper scaffold (local only)', () => {
  it('uses explicit public allowlists', () => {
    assert.ok(PROPERTY_PUBLIC.has('title'));
    assert.ok(!PROPERTY_PUBLIC.has('sellerPhone'));
    assert.ok(RENTAL_PUBLIC.has('rent'));
    assert.ok(!RENTAL_PUBLIC.has('contactPhone'));
  });

  it('marks valid fixture record dry-run-ready and counts private fields without revealing values', () => {
    const result = mapRecord({
      propertyId: 'test-1',
      title: 'Test plot',
      sellerPhone: 'secret-phone',
      documents: ['secret-url'],
      legacyField: 'unknown'
    }, 'property', 0);
    assert.equal(result.outcome, 'dry-run-ready');
    assert.equal(result.privateKeyCount, 2);
    assert.equal(result.unknownKeyCount, 1);
    assert.equal(result.publicProjectionPassesSensitiveKeyCheck, true);
    assert.ok(!JSON.stringify(result).includes('secret-phone'));
    assert.ok(!JSON.stringify(result).includes('secret-url'));
  });

  it('flags missing IDs and invalid titles for manual review', () => {
    const result = mapRecord({ title: 'x' }, 'property', 1);
    assert.equal(result.outcome, 'manual-review');
    assert.ok(result.reasons.length > 0);
  });

  it('handles non-object records safely', () => {
    assert.equal(mapRecord(null, 'rental', 2).outcome, 'manual-review');
  });
});
