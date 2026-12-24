const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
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
  it('redacts unsafe and sensitive field keys without treating redaction as a path collision', () => {
    const summary = summarizeRecords([
      { 'nested.value': 'unsafe key value', nested: { value: 'ordinary value' }, 'private.email': 'private path', private: { email: 'private field' } }
    ]);
    assert.ok(summary.fieldSummary.some(field => field.path === '[unsafe-field-redacted]'));
    assert.ok(summary.fieldSummary.some(field => field.path === '[sensitive-field-redacted]'));
    assert.ok(!JSON.stringify(summary).includes('unsafe key value'));
    assert.ok(!JSON.stringify(summary).includes('private path'));
  });
  it('does not traverse or reveal nested contents under a sensitive object key', () => {
    const summary = summarizeRecords([{ privateDocument: { ownerName: 'NESTED_PRIVATE_NAME', internalCode: 'NESTED_PRIVATE_CODE' }, publicTitle: 'Public' }]);
    assert.ok(summary.fieldSummary.some(field => field.path === '[sensitive-field-redacted]' && field.type === 'object'));
    assert.ok(!summary.fieldSummary.some(field => field.path.includes('ownerName') || field.path.includes('internalCode')));
    assert.ok(!JSON.stringify(summary).includes('NESTED_PRIVATE_NAME'));
    assert.ok(!JSON.stringify(summary).includes('NESTED_PRIVATE_CODE'));
    assert.ok(summary.fieldSummary.some(field => field.path === 'publicTitle'));
  });
  it('redacts sensitive keys inside arrays of objects without leaking nested values', () => {
    const summary = summarizeRecords([{ entries: [{ email: 'ARRAY_PRIVATE_EMAIL', status: 'active' }, { phone: 'ARRAY_PRIVATE_PHONE', status: 'pending' }] }]);
    assert.ok(summary.fieldSummary.some(field => field.path === 'entries.[].[sensitive-field-redacted]'));
    assert.ok(summary.fieldSummary.some(field => field.path === 'entries.[].status'));
    assert.ok(!JSON.stringify(summary).includes('ARRAY_PRIVATE_EMAIL'));
    assert.ok(!JSON.stringify(summary).includes('ARRAY_PRIVATE_PHONE'));
  });
  it('does not traverse nested schema below unsafe field keys', () => {
    const summary = summarizeRecords([{ 'odd.key': { hiddenEmail: 'UNSAFE_NESTED_EMAIL', internalField: 'UNSAFE_NESTED_FIELD' }, publicField: 'ok' }]);
    assert.ok(summary.fieldSummary.some(field => field.path === '[unsafe-field-redacted]' && field.type === 'object'));
    assert.ok(!summary.fieldSummary.some(field => field.path.includes('hiddenEmail') || field.path.includes('internalField')));
    assert.ok(!JSON.stringify(summary).includes('UNSAFE_NESTED_EMAIL'));
    assert.ok(!JSON.stringify(summary).includes('UNSAFE_NESTED_FIELD'));
    assert.ok(summary.fieldSummary.some(field => field.path === 'publicField'));
  });
  it('rejects scalar, null, and array records rather than silently skipping schema', () => {
    assert.throws(() => summarizeRecords([null]), /each record must be a plain object/);
    assert.throws(() => summarizeRecords(['string record']), /each record must be a plain object/);
    assert.throws(() => summarizeRecords([[{ title: 'nested array record' }]]), /each record must be a plain object/);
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
  it('rejects duplicate and colliding sanitized collection paths', () => {
    assert.throws(() => inventoryFixture({ collections: [
      { path: 'properties', records: [] }, { path: 'properties', records: [] }
    ] }), /duplicate or colliding/);
    assert.throws(() => inventoryFixture({ collections: [
      { path: 'private_user!123', records: [] }, { path: 'private_user!456', records: [] }
    ] }), /duplicate or colliding/);
  });
  it('rejects collection counts beyond the safety limit', () => {
    assert.throws(() => inventoryFixture({ collections: Array(501).fill({ path: 'items', records: [] }) }), /collection limit/);
  });
  it('rejects malformed fixture shapes', () => {
    assert.throws(() => inventoryFixture({}), /collections/);
    assert.throws(() => inventoryFixture({ collections: [{ records: [] }] }), /path required/);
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
  it('reports logical field presence across type variants without false missing counts', () => {
    const result = summarizeRecords([
      { amount: 10, maybe: null },
      { amount: 'ten', maybe: 'present' },
      { amount: true }
    ]);
    const amount = result.logicalFieldSummary.find(field => field.path === 'amount');
    assert.equal(amount.recordsPresent, 3);
    assert.equal(amount.recordsMissing, 0);
    assert.deepEqual(amount.typeDistribution.map(item => item.type), ['boolean', 'number', 'string']);
    const maybe = result.logicalFieldSummary.find(field => field.path === 'maybe');
    assert.equal(maybe.recordsPresent, 2);
    assert.equal(maybe.recordsMissing, 1);
    assert.equal(maybe.nullRecords, 1);
    assert.deepEqual(maybe.typeDistribution.map(item => item.type), ['null', 'string']);
  });
  it('counts logical field presence once per record despite nested array repeats', () => {
    const result = summarizeRecords([{ tags: [{ label: 'a' }, { label: 'b' }] }, { tags: [] }]);
    const label = result.logicalFieldSummary.find(field => field.path === 'tags.[].label');
    assert.equal(label.recordsPresent, 1);
    assert.equal(label.recordsMissing, 1);
    assert.equal(label.occurrences, 2);
  });
  it('redacts multiple unsafe field keys safely while retaining visible nested schema', () => {
    const result = summarizeRecords([
      { 'nested.value': 'secret dotted key', nested: { value: 'normal nested key' }, 'bad/key': 'slash key' }
    ]);
    const paths = result.logicalFieldSummary.map(field => field.path);
    assert.ok(paths.includes('[unsafe-field-redacted]'));
    assert.ok(paths.includes('nested.value'));
    assert.ok(!paths.includes('bad/key'));
    assert.ok(!JSON.stringify(result).includes('secret dotted key'));
    assert.ok(!JSON.stringify(result).includes('slash key'));
  });
  it('rejects unsafe or overly long collection path segments without echoing them', () => {
    const secret = 'private_user!98765';
    const result = inventoryFixture({ collections: [{ path: 'properties/' + secret, records: [] }] });
    assert.equal(result.collections[0].path, '[collection-path-redacted]');
    assert.ok(!JSON.stringify(result).includes(secret));
    assert.equal(sanitizeCollectionPath('valid_collection/sub_items'), 'valid_collection/sub_items');
  });
  it('CLI rejection output does not echo malformed record content or fixture path', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inventory-reject-privacy-'));
    const fixturePath = path.join(dir, 'private_fixture_name.json');
    const secret = 'REJECT_SECRET_12345';
    fs.writeFileSync(fixturePath, JSON.stringify({ collections: [{ path: 'items', records: [secret] }] }));
    const run = spawnSync(process.execPath, [path.join(__dirname, '../scripts/inventory-fixture.js'), fixturePath], { encoding: 'utf8' });
    fs.rmSync(dir, { recursive: true, force: true });
    assert.equal(run.status, 2);
    const combined = run.stdout + run.stderr;
    assert.ok(combined.includes('each record must be a plain object'));
    assert.ok(!combined.includes(secret));
    assert.ok(!combined.includes(fixturePath));
    assert.ok(!combined.includes('private_fixture_name'));
  });
  it('CLI output does not disclose synthetic values or unsafe collection path text', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inventory-privacy-'));
    const fixturePath = path.join(dir, 'fixture.json');
    const secretValue = 'CLI_SECRET_VALUE_84921';
    const secretPath = 'private_user!84921';
    fs.writeFileSync(fixturePath, JSON.stringify({
      collections: [{ path: 'users/' + secretPath, records: [{ title: secretValue, phone: '5550001234' }] }]
    }));
    const run = spawnSync(process.execPath, [path.join(__dirname, '../scripts/inventory-fixture.js'), fixturePath], { encoding: 'utf8' });
    fs.rmSync(dir, { recursive: true, force: true });
    assert.equal(run.status, 0, run.stderr);
    assert.ok(run.stdout.includes('[collection-path-redacted]'));
    assert.ok(!run.stdout.includes(secretValue));
    assert.ok(!run.stdout.includes(secretPath));
    assert.ok(!run.stdout.includes('5550001234'));
  });
});
