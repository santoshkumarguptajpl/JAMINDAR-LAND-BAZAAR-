const assert = require('node:assert/strict');
const { mapRecord, mapRecords, PROPERTY_PUBLIC, RENTAL_PUBLIC } = require('../scripts/migration-dry-run');

describe('Phase 9 migration mapper scaffold (local only)', () => {
  it('uses explicit public allowlists', () => {
    assert.ok(PROPERTY_PUBLIC.has('title'));
    assert.ok(!PROPERTY_PUBLIC.has('sellerPhone'));
    assert.ok(RENTAL_PUBLIC.has('rent'));
    assert.ok(!RENTAL_PUBLIC.has('contactPhone'));
  });
  it('marks fixture record ready and counts private fields without revealing values', () => {
    const result = mapRecord({ propertyId: 'test-1', title: 'Test plot', sellerPhone: 'secret-phone', documents: ['secret-url'], legacyField: 'unknown' }, 'property', 0);
    assert.equal(result.outcome, 'dry-run-ready');
    assert.equal(result.privateKeyCount, 2);
    assert.equal(result.unknownKeyCount, 1);
    assert.ok(!JSON.stringify(result).includes('secret-phone'));
    assert.ok(!JSON.stringify(result).includes('secret-url'));
  });
  it('flags missing IDs and invalid titles', () => {
    assert.equal(mapRecord({ title: 'x' }, 'property', 1).outcome, 'manual-review');
  });
  it('rejects nested object values in allowlisted fields', () => {
    const result = mapRecord({ propertyId: 'p1', title: 'Valid plot', images: [{ privateDocumentUrl: 'secret' }] }, 'property', 0);
    assert.equal(result.outcome, 'manual-review');
    assert.ok(result.reasons.some(reason => reason.includes('Invalid value')));
    assert.ok(!JSON.stringify(result).includes('secret'));
  });
  it('rejects invalid numeric, boolean, and array field types', () => {
    assert.equal(mapRecord({ propertyId: 'p1', title: 'Valid plot', price: { value: 100 } }, 'property', 0).outcome, 'manual-review');
    assert.equal(mapRecord({ propertyId: 'p1', title: 'Valid plot', verified: 'yes' }, 'property', 0).outcome, 'manual-review');
    assert.equal(mapRecord({ propertyId: 'p1', title: 'Valid plot', images: ['ok', 5] }, 'property', 0).outcome, 'manual-review');
  });
  it('marks duplicate fixture IDs for manual review', () => {
    const results = mapRecords([{ propertyId: 'dup', title: 'Plot one' }, { propertyId: 'dup', title: 'Plot two' }], 'property');
    assert.ok(results.every(result => result.outcome === 'manual-review'));
    assert.ok(results.every(result => result.reasons.includes('Duplicate record ID in fixture')));
  });
  it('handles non-object records safely', () => {
    assert.equal(mapRecord(null, 'rental', 2).outcome, 'manual-review');
  });
});
