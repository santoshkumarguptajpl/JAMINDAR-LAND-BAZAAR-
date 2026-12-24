#!/usr/bin/env node
'use strict';

/**
 * Phase 16 local fixture inventory only.
 * No Firebase SDK, network access, credentials, or database writes.
 * Reports field names/types and counts only; never emits record values.
 */
const fs = require('node:fs');
const path = require('node:path');

const SENSITIVE_FIELD = /phone|email|name|address|khata|plot|document|token|secret|password|contact|message|note|identity|owner|seller|agent|admin|uid|auth/i;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_RECORDS = 10000;
const MAX_DEPTH = 12;
const MAX_FIELDS = 5000;

function typeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return 'object';
  return typeof value;
}
function safeFieldName(key) {
  return SENSITIVE_FIELD.test(key) ? '[sensitive-field-redacted]' : key;
}
function summarizeRecords(records) {
  if (!Array.isArray(records)) throw new Error('records must be an array');
  if (records.length > MAX_RECORDS) throw new Error('record limit exceeded');
  const fieldStats = new Map();
  let sensitiveFieldOccurrences = 0;
  function visit(value, prefix, depth) {
    if (depth > MAX_DEPTH) throw new Error('nested structure depth limit exceeded');
    if (!value || typeof value !== 'object') return;
    const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
    for (const [key, child] of entries) {
      const sensitive = !Array.isArray(value) && SENSITIVE_FIELD.test(key);
      if (sensitive) sensitiveFieldOccurrences++;
      const visibleKey = Array.isArray(value) ? '[]' : safeFieldName(key);
      const fieldPath = prefix ? prefix + '.' + visibleKey : visibleKey;
      const statKey = fieldPath + '|' + typeOf(child);
      const stat = fieldStats.get(statKey) || { path: fieldPath, type: typeOf(child), occurrences: 0 };
      stat.occurrences++;
      fieldStats.set(statKey, stat);
      if (fieldStats.size > MAX_FIELDS) throw new Error('field summary limit exceeded');
      if (!sensitive) visit(child, fieldPath, depth + 1);
    }
  }
  for (const record of records) visit(record, '', 0);
  return {
    recordCount: records.length,
    fieldSummary: [...fieldStats.values()].sort((a, b) => a.path.localeCompare(b.path) || a.type.localeCompare(b.type)),
    sensitiveFieldOccurrences,
    recordValuesIncluded: false
  };
}
function inventoryFixture(fixture) {
  if (!fixture || typeof fixture !== 'object' || Array.isArray(fixture)) throw new Error('fixture must be an object');
  if (!Array.isArray(fixture.collections)) throw new Error('fixture.collections must be an array');
  const collections = fixture.collections.map(collection => {
    if (!collection || typeof collection.path !== 'string' || !collection.path.trim()) throw new Error('collection path required');
    return { path: collection.path, ...summarizeRecords(collection.records) };
  });
  return { mode: 'LOCAL_FIXTURE_INVENTORY_ONLY', remoteConnection: false, writesPerformed: 0, collections };
}
function main() {
  const input = process.argv[2];
  if (!input) { console.error('Usage: node scripts/inventory-fixture.js <synthetic-fixture.json>'); process.exitCode = 2; return; }
  const resolved = path.resolve(input);
  if (!fs.existsSync(resolved)) { console.error('Fixture not found.'); process.exitCode = 2; return; }
  if (fs.statSync(resolved).size > MAX_FILE_BYTES) { console.error('Fixture size limit exceeded.'); process.exitCode = 2; return; }
  let fixture;
  try { fixture = JSON.parse(fs.readFileSync(resolved, 'utf8')); }
  catch { console.error('Fixture is invalid JSON.'); process.exitCode = 2; return; }
  try { console.log(JSON.stringify(inventoryFixture(fixture), null, 2)); }
  catch (error) { console.error('Inventory rejected:', error.message); process.exitCode = 2; }
}
module.exports = { typeOf, safeFieldName, summarizeRecords, inventoryFixture };
if (require.main === module) main();
