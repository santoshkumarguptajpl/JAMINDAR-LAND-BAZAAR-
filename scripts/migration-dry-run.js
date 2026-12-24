#!/usr/bin/env node
'use strict';

/**
 * Phase 9 safe migration mapper scaffold.
 * Reads local JSON fixtures only; never connects to Firebase and never writes data.
 * Usage: node scripts/migration-dry-run.js path/to/fixture.json
 */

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
  'internalNotes', 'exactAddress', 'khata', 'plotNumber'
]);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function pickAllowed(source, allowlist) {
  const output = {};
  for (const key of allowlist) {
    if (Object.prototype.hasOwnProperty.call(source, key)) output[key] = source[key];
  }
  return output;
}

function mapRecord(record, kind, index) {
  if (!isPlainObject(record)) {
    return { index, outcome: 'manual-review', reasons: ['Record must be a JSON object'] };
  }
  const publicKeys = kind === 'property' ? PROPERTY_PUBLIC : RENTAL_PUBLIC;
  const idKey = kind === 'property' ? 'propertyId' : 'rentalId';
  const id = record[idKey];
  const reasons = [];
  if (typeof id !== 'string' || !id.trim()) reasons.push(`Missing or invalid ${idKey}`);
  if (typeof record.title !== 'string' || record.title.trim().length < 3) {
    reasons.push('Missing or invalid title');
  }
  const publicRecord = pickAllowed(record, publicKeys);
  const privateKeys = Object.keys(record).filter(key => SENSITIVE_KEYS.has(key));
  const unknownKeys = Object.keys(record).filter(key => !publicKeys.has(key) && !SENSITIVE_KEYS.has(key));
  const hasSensitiveInPublic = Object.keys(publicRecord).some(key => SENSITIVE_KEYS.has(key));
  if (hasSensitiveInPublic) reasons.push('Sensitive key found in public projection');
  if (reasons.length) {
    return { index, outcome: 'manual-review', reasons, privateKeyCount: privateKeys.length, unknownKeyCount: unknownKeys.length };
  }
  return {
    index,
    outcome: 'dry-run-ready',
    publicKeyCount: Object.keys(publicRecord).length,
    privateKeyCount: privateKeys.length,
    unknownKeyCount: unknownKeys.length,
    sensitiveFieldsExcluded: privateKeys.length,
    publicProjectionPassesSensitiveKeyCheck: !hasSensitiveInPublic
  };
}

function main() {
  const input = process.argv[2];
  if (!input) {
    console.error('Usage: node scripts/migration-dry-run.js <local-fixture.json>');
    process.exitCode = 2;
    return;
  }
  const resolved = path.resolve(input);
  if (!fs.existsSync(resolved)) {
    console.error('Fixture file not found:', resolved);
    process.exitCode = 2;
    return;
  }
  let fixture;
  try {
    fixture = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch {
    console.error('Fixture is not valid JSON.');
    process.exitCode = 2;
    return;
  }
  if (!isPlainObject(fixture) || !['property', 'rental'].includes(fixture.kind) || !Array.isArray(fixture.records)) {
    console.error('Fixture shape must be { "kind": "property"|"rental", "records": [] }.');
    process.exitCode = 2;
    return;
  }
  const results = fixture.records.map((record, index) => mapRecord(record, fixture.kind, index));
  const ready = results.filter(result => result.outcome === 'dry-run-ready').length;
  const review = results.length - ready;
  console.log(JSON.stringify({
    mode: 'LOCAL_FIXTURE_DRY_RUN_ONLY',
    firebaseConnected: false,
    writesPerformed: 0,
    inputRecordCount: results.length,
    dryRunReadyCount: ready,
    manualReviewCount: review,
    results
  }, null, 2));
  if (review) process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { mapRecord, PROPERTY_PUBLIC, RENTAL_PUBLIC };
