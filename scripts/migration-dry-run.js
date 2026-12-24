#!/usr/bin/env node
'use strict';

/** Phase 9 fixture-only mapper. No Firebase connection or writes. */
const fs = require('node:fs');
const path = require('node:path');

const PROPERTY_PUBLIC = new Set([
  'propertyId', 'title', 'description', 'district', 'block', 'panchayat',
  'village', 'category', 'classType', 'area', 'areaVal', 'areaUnit',
  'price', 'priceVal', 'road', 'roadDetails', 'facing', 'landmark',
  'image', 'images', 'status', 'approvalStatus', 'verificationStatus',
  'verified', 'createdAt', 'updatedAt'
]);
const RENTAL_PUBLIC = new Set([
  'rentalId', 'image', 'imageUrls', 'type', 'title', 'district', 'location',
  'locality', 'rent', 'deposit', 'area', 'furnishing', 'parking',
  'availableFrom', 'description', 'status', 'approvalStatus',
  'verificationStatus', 'verified', 'createdAt', 'updatedAt'
]);
const SENSITIVE_KEYS = new Set([
  'sellerPhone', 'contactPhone', 'phone', 'sellerName', 'contactName',
  'sellerId', 'ownerId', 'agentId', 'adminId', 'documents',
  'identityDocument', 'documentUrl', 'consentAccepted', 'acceptedAt',
  'internalNotes', 'exactAddress', 'khata', 'plotNumber', 'email',
  'sellerEmail', 'contactEmail', 'privateDocumentUrl'
]);
const BOOLEAN_FIELDS = new Set(['verified']);
const NUMERIC_FIELDS = new Set(['area', 'areaVal', 'price', 'priceVal', 'rent', 'deposit']);
const ARRAY_FIELDS = new Set(['images', 'imageUrls']);
const DATE_FIELDS = new Set(['createdAt', 'updatedAt', 'availableFrom']);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function validValue(key, value) {
  if (BOOLEAN_FIELDS.has(key)) return typeof value === 'boolean';
  if (NUMERIC_FIELDS.has(key)) return typeof value === 'number' && Number.isFinite(value) && value >= 0;
  if (ARRAY_FIELDS.has(key)) return Array.isArray(value) && value.every(item => typeof item === 'string' && item.length <= 2048);
  if (DATE_FIELDS.has(key)) return typeof value === 'string' && value.length <= 64;
  return value === null || (typeof value === 'string' && value.length <= 10000);
}
function pickAllowed(source, allowlist) {
  const output = {};
  for (const key of allowlist) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
    if (!validValue(key, source[key])) return { output: {}, invalidField: key };
    output[key] = source[key];
  }
  return { output, invalidField: null };
}
function mapRecord(record, kind, index, duplicateId = false) {
  if (!isPlainObject(record)) return { index, outcome: 'manual-review', reasons: ['Record must be a JSON object'] };
  const allowlist = kind === 'property' ? PROPERTY_PUBLIC : RENTAL_PUBLIC;
  const idKey = kind === 'property' ? 'propertyId' : 'rentalId';
  const reasons = [];
  const id = record[idKey];
  if (typeof id !== 'string' || !id.trim() || id.length > 128) reasons.push(`Missing or invalid ${idKey}`);
  if (duplicateId) reasons.push('Duplicate record ID in fixture');
  if (typeof record.title !== 'string' || record.title.trim().length < 3 || record.title.length > 300) reasons.push('Missing or invalid title');
  const { output: publicRecord, invalidField } = pickAllowed(record, allowlist);
  if (invalidField) reasons.push(`Invalid value type/size for allowlisted field: ${invalidField}`);
  const privateKeyCount = Object.keys(record).filter(key => SENSITIVE_KEYS.has(key)).length;
  const unknownKeyCount = Object.keys(record).filter(key => !allowlist.has(key) && !SENSITIVE_KEYS.has(key)).length;
  if (Object.keys(publicRecord).some(key => SENSITIVE_KEYS.has(key))) reasons.push('Sensitive key found in public projection');
  if (reasons.length) return { index, outcome: 'manual-review', reasons, privateKeyCount, unknownKeyCount };
  return { index, outcome: 'dry-run-ready', publicKeyCount: Object.keys(publicRecord).length, privateKeyCount, unknownKeyCount, sensitiveFieldsExcluded: privateKeyCount, publicProjectionPassesSensitiveKeyCheck: true };
}
function mapRecords(records, kind) {
  const idKey = kind === 'property' ? 'propertyId' : 'rentalId';
  const counts = new Map();
  for (const record of records) {
    if (isPlainObject(record) && typeof record[idKey] === 'string' && record[idKey].trim()) {
      counts.set(record[idKey], (counts.get(record[idKey]) || 0) + 1);
    }
  }
  return records.map((record, index) => mapRecord(record, kind, index,
    isPlainObject(record) && typeof record[idKey] === 'string' && counts.get(record[idKey]) > 1));
}
function main() {
  const input = process.argv[2];
  if (!input) { console.error('Usage: node scripts/migration-dry-run.js <local-fixture.json>'); process.exitCode = 2; return; }
  const resolved = path.resolve(input);
  if (!fs.existsSync(resolved)) { console.error('Fixture file not found:', resolved); process.exitCode = 2; return; }
  let fixture;
  try { fixture = JSON.parse(fs.readFileSync(resolved, 'utf8')); }
  catch { console.error('Fixture is not valid JSON.'); process.exitCode = 2; return; }
  if (!isPlainObject(fixture) || !['property', 'rental'].includes(fixture.kind) || !Array.isArray(fixture.records)) {
    console.error('Fixture shape must be { "kind": "property"|"rental", "records": [] }.'); process.exitCode = 2; return;
  }
  const results = mapRecords(fixture.records, fixture.kind);
  const ready = results.filter(result => result.outcome === 'dry-run-ready').length;
  console.log(JSON.stringify({ mode: 'LOCAL_FIXTURE_DRY_RUN_ONLY', firebaseConnected: false, writesPerformed: 0, inputRecordCount: results.length, dryRunReadyCount: ready, manualReviewCount: results.length - ready, results }, null, 2));
  if (results.some(result => result.outcome !== 'dry-run-ready')) process.exitCode = 1;
}

module.exports = { mapRecord, mapRecords, PROPERTY_PUBLIC, RENTAL_PUBLIC, validValue };
if (require.main === module) main();
