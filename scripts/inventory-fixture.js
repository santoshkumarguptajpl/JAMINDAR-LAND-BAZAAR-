#!/usr/bin/env node
'use strict';

/**
 * Phase 18 local synthetic fixture inventory.
 * No Firebase SDK, network, credentials, or database writes.
 * Output contains schema metadata only; never record values.
 */
const fs = require('node:fs');
const path = require('node:path');

const SENSITIVE_FIELD = /phone|email|name|address|khata|plot|document|token|secret|password|contact|message|note|identity|owner|seller|agent|admin|uid|auth|aadhaar|pan|account|bank|location|lat|long|url|link|description|comment|feedback|birth|dob/i;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_RECORDS = 10000;
const MAX_COLLECTIONS = 500;
const MAX_DEPTH = 12;
const MAX_FIELDS = 5000;
const SAFE_PATH_SEGMENT = /^[a-z][a-z0-9_-]{0,50}$/i;

function typeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return 'object';
  return typeof value;
}
function safeFieldName(key) {
  if (SENSITIVE_FIELD.test(key)) return '[sensitive-field-redacted]';
  if (!/^[a-z][a-z0-9_-]{0,50}$/i.test(key)) return '[unsafe-field-redacted]';
  return key;
}
function sanitizeCollectionPath(input) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('collection path required');
  const segments = input.split('/');
  if (segments.length > 8 || segments.some(segment => !SAFE_PATH_SEGMENT.test(segment) || SENSITIVE_FIELD.test(segment))) {
    return '[collection-path-redacted]';
  }
  return segments.join('/');
}
function summarizeRecords(records) {
  if (!Array.isArray(records)) throw new Error('records must be an array');
  if (records.length > MAX_RECORDS) throw new Error('record limit exceeded');
  if (records.some(record => !record || typeof record !== 'object' || Array.isArray(record))) {
    throw new Error('each record must be a plain object');
  }
  const fieldStats = new Map();
  const recordFieldPresence = new Map();
  const normalizedPathOwners = new Map();
  let sensitiveFieldOccurrences = 0;
  function visit(value, prefix, depth, recordIndex) {
    if (depth > MAX_DEPTH) throw new Error('nested structure depth limit exceeded');
    if (!value || typeof value !== 'object') return;
    const entries = Array.isArray(value) ? value.map(v => ['[]', v]) : Object.entries(value);
    for (const [key, child] of entries) {
      const sensitive = !Array.isArray(value) && SENSITIVE_FIELD.test(key);
      const unsafe = !Array.isArray(value) && !SAFE_PATH_SEGMENT.test(key);
      if (sensitive) sensitiveFieldOccurrences++;
      const visibleKey = Array.isArray(value) ? '[]' : safeFieldName(key);
      const fieldPath = prefix ? prefix + '.' + visibleKey : visibleKey;
      const rawPath = prefix ? prefix + '.' + key : key;
      const pathOwner = normalizedPathOwners.get(fieldPath);
      // Several private/unsafe keys intentionally collapse to the same redaction marker.
      // That is safe aggregation, not a schema-path collision; preserve strict checks
      // against distinct visible raw keys mapping to the same visible output path
      // for visible paths and for collisions between visible and redacted path classes.
      if (pathOwner !== undefined && pathOwner.rawPath !== rawPath && !(pathOwner.redacted && (sensitive || visibleKey === '[unsafe-field-redacted]'))) {
        throw new Error('duplicate or colliding normalized field path');
      }
      normalizedPathOwners.set(fieldPath, { rawPath, redacted: sensitive || visibleKey === '[unsafe-field-redacted]' });
      const statKey = fieldPath + '|' + typeOf(child);
      const stat = fieldStats.get(statKey) || { path: fieldPath, type: typeOf(child), occurrences: 0, recordsPresent: new Set() };
      stat.occurrences++;
      stat.recordsPresent.add(recordIndex);
      fieldStats.set(statKey, stat);
      if (fieldStats.size > MAX_FIELDS) throw new Error('field summary limit exceeded');
      // Stop at sensitive or unsafe parent keys: their nested shape may itself
      // disclose private schema or data aliases even when values are omitted.
      if (!sensitive && !unsafe) visit(child, fieldPath, depth + 1, recordIndex);
    }
  }
  records.forEach((record, index) => visit(record, '', 0, index));
  const normalized = [...fieldStats.values()].map(stat => ({
    path: stat.path,
    type: stat.type,
    occurrences: stat.occurrences,
    recordsPresent: stat.recordsPresent.size,
    recordsMissing: records.length - stat.recordsPresent.size
  })).sort((a, b) => a.path.localeCompare(b.path) || a.type.localeCompare(b.type));
  const byPath = new Map();
  for (const stat of fieldStats.values()) {
    const logical = byPath.get(stat.path) || {
      path: stat.path,
      recordsPresentSet: new Set(),
      nullRecordsSet: new Set(),
      typeDistribution: new Map(),
      occurrences: 0
    };
    for (const index of stat.recordsPresent) logical.recordsPresentSet.add(index);
    if (stat.type === 'null') {
      for (const index of stat.recordsPresent) logical.nullRecordsSet.add(index);
    }
    logical.typeDistribution.set(stat.type, {
      type: stat.type,
      occurrences: stat.occurrences,
      recordsPresent: stat.recordsPresent.size
    });
    logical.occurrences += stat.occurrences;
    byPath.set(stat.path, logical);
  }
  const logicalFieldSummary = [...byPath.values()].map(logical => ({
    path: logical.path,
    occurrences: logical.occurrences,
    recordsPresent: logical.recordsPresentSet.size,
    recordsMissing: records.length - logical.recordsPresentSet.size,
    nullRecords: logical.nullRecordsSet.size,
    typeDistribution: [...logical.typeDistribution.values()].sort((a, b) => a.type.localeCompare(b.type))
  })).sort((a, b) => a.path.localeCompare(b.path));
  const schemaVariantPaths = logicalFieldSummary.filter(field => field.typeDistribution.length > 1).map(field => ({
    path: field.path,
    types: field.typeDistribution.map(item => item.type)
  }));
  const nullFieldCount = normalized.filter(item => item.type === 'null').length;
  return {
    recordCount: records.length,
    fieldSummary: normalized,
    logicalFieldSummary,
    schemaVariantPaths,
    nullFieldCount,
    sensitiveFieldOccurrences,
    recordValuesIncluded: false
  };
}
function inventoryFixture(fixture) {
  if (!fixture || typeof fixture !== 'object' || Array.isArray(fixture)) throw new Error('fixture must be an object');
  if (!Array.isArray(fixture.collections)) throw new Error('fixture.collections must be an array');
  if (fixture.collections.length > MAX_COLLECTIONS) throw new Error('collection limit exceeded');
  const seenPaths = new Set();
  const collections = fixture.collections.map(collection => {
    if (!collection || typeof collection !== 'object' || Array.isArray(collection)) throw new Error('invalid collection entry');
    const safePath = sanitizeCollectionPath(collection.path);
    if (seenPaths.has(safePath)) throw new Error('duplicate or colliding collection path');
    seenPaths.add(safePath);
    return { path: safePath, ...summarizeRecords(collection.records) };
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
module.exports = { typeOf, safeFieldName, sanitizeCollectionPath, summarizeRecords, inventoryFixture };
if (require.main === module) main();
