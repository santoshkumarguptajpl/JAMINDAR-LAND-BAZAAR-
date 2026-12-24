const assert = require('node:assert/strict');
const { summarizeRecords, inventoryFixture, safeFieldName, sanitizeCollectionPath } = require('../scripts/inventory-fixture');

describe('Phase 16 local fixture inventory', () => {
  it('summarizes schema types and counts without record values', () => {
    const summary = summarizeRecords([{ title: 'SECRET TITLE', price: 123, verified: true }, { title: 'OTHER SECRET', price: 250 }]);
    assert.equal(summary.recordCount, 2);
    assert.ok(summary.fieldSummary.some(field => field.path === 'price' && field.type === 'number' && field.occurrences === 2));
    assert.ok(!JSON.stringify(summary).includes('SECRET TITLE'));
    assert.equal(summary.recordValuesIncluded, false);
  });
  it('redacts sensitive field names and never emits their values', () => {
    const summary = summarizeRecords([{ sellerPhone: '9999999999', email: 'private@example.test', title: 'public title' }]);
    assert.ok(summary.fieldSummary.every(field => !/sellerPhone|email/i.test(field.path)));
    assert.ok(!JSON.stringify(summary).includes('9999999999'));
    assert.ok(!JSON.stringify(summary).includes('private@example.test'));
    assert.equal(summary.sensitiveFieldOccurrences, 2);
    assert.equal(safeFieldName('ownerId'), '[sensitive-field-redacted]');
  });
  it('summarizes nested structures without copying values', () => {
    const summary = summarizeRecords([{ details: { area: 12, privateDocumentUrl: 'https://secret.test/file' } }]);
    assert.ok(summary.fieldSummary.some(field => field.path === 'details.area'));
    assert.ok(summary.fieldSummary.some(field => field.path.includes('[sensitive-field-redacted]')));
    assert.ok(!JSON.stringify(summary).includes('secret.test'));
  });
  it('rejects excessive record count and nesting', () => {
    assert.throws(() => summarizeRecords(Array(10001).fill({})), /record limit/);
    let nested = 'leaf';
    for (let i = 0; i < 14; i++) nested = { child: nested };
    assert.throws(() => summarizeRecords([nested]), /depth limit/);
  });
  it('produces an explicit local-only inventory envelope', () => {
    const result = inventoryFixture({ collections: [{ path: 'properties', records: [{ title: 'Fixture', price: 5 }] }] });
    assert.equal(result.mode, 'LOCAL_FIXTURE_INVENTORY_ONLY');
    assert.equal(result.remoteConnection, false);
    assert.equal(result.writesPerformed, 0);
    assert.equal(result.collections[0].recordCount, 1);
  });
  it('rejects malformed fixture shapes', () => {
    assert.throws(() => inventoryFixture({}), /collections/);
    assert.throws(() => inventoryFixture({ collections: [{ records: [] }] }), /path required/);
  });
});

  it('redacts unsafe collection paths', () => {
    const result = inventoryFixture({ collections: [{ path: 'users/private@example.test', records: [] }] });
    assert.equal(result.collections[0].path, '[collection-path-redacted]');
  });
  it('normalizes nested arrays and reports missing/null/type variants', () => {
    const result = summarizeRecords([
      { tags: ['one', 'two'], amount: 10, optional: null },
      { tags: ['three'], amount: 'ten' }
    ]);
    assert.ok(result.fieldSummary.some(field => field.path === 'tags.[]'));
    assert.ok(result.fieldSummary.some(field => field.path === 'optional' && field.recordsMissing === 1));
    assert.ok(result.fieldSummary.some(field => field.path === 'amount' && field.type === 'number' && field.recordsMissing === 1));
    assert.ok(result.schemaVariantPaths.some(field => field.path === 'amount' && field.types.includes('number') && field.types.includes('string')));
    assert.equal(result.nullFieldCount, 1);
  });
  it('rejects unsafe or overly long collection path segments without echoing them', () => {
    const secret = 'private_user_98765';
    const result = inventoryFixture({ collections: [{ path: 'properties/' + secret, records: [] }] });
    assert.equal(result.collections[0].path, '[collection-path-redacted]');
    assert.ok(!JSON.stringify(result).includes(secret));
    assert.equal(sanitizeCollectionPath('valid_collection/sub_items'), 'valid_collection/sub_items');
  });
