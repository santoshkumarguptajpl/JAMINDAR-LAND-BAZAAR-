/**
 * Synthetic/testable public field allowlist projection builder.
 * NOT an authorization or approval gate. Never trust client-supplied status,
 * verified, approvalStatus, or this helper to authorize public publication.
 * A trusted server/Admin-controlled workflow must gate writes separately.
 * Not wired to current index.html or migration.
 */
const PROPERTY_PUBLIC_FIELDS = Object.freeze([
  'propertyId','title','description','district','block','panchayat','village',
  'category','classType','area','areaVal','areaUnit','price','priceVal',
  'road','roadDetails','facing','landmark','image','images','createdAt','updatedAt'
]);
const RENTAL_PUBLIC_FIELDS = Object.freeze([
  'rentalId','type','title','description','district','location','locality',
  'rent','deposit','area','furnishing','parking','availableFrom','image',
  'imageUrls','createdAt','updatedAt'
]);
function pickFields(source, fields) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new TypeError('Listing source must be a plain object');
  }
  const projection = {};
  for (const key of fields) {
    if (Object.prototype.hasOwnProperty.call(source, key)) projection[key] = source[key];
  }
  return projection;
}
function isSafePublicImageUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  let parsed;
  try { parsed = new URL(value); } catch { return false; }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return false;
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host === '0.0.0.0' ||
      host === '::1' || host.startsWith('127.') || host.startsWith('10.') ||
      host.startsWith('192.168.') || /^172\\.(1[6-9]|2[0-9]|3[0-1])\\./.test(host)) return false;
  return true;
}
function validateImageField(value, fieldName) {
  if (value === undefined || value === null || value === '') return;
  if (!isSafePublicImageUrl(value)) throw new Error(fieldName + ' must be a safe HTTPS public image URL');
}
function validateImageList(value, fieldName) {
  if (value === undefined) return;
  if (!Array.isArray(value) || value.length > 5) {
    throw new Error(fieldName + ' must be a list of at most five URLs');
  }
  for (const url of value) validateImageField(url, fieldName);
}
function assertPublicShape(projection, idField) {
  if (typeof projection[idField] !== 'string' || !projection[idField].trim()) {
    throw new Error('Public listing requires a non-empty public identifier');
  }
  if (typeof projection.title !== 'string' || projection.title.trim().length < 3 ||
      projection.title.length > 200) {
    throw new Error('Public listing title is invalid');
  }
}
function projectPublicProperty(source) {
  const result = pickFields(source, PROPERTY_PUBLIC_FIELDS);
  assertPublicShape(result, 'propertyId');
  if (typeof result.priceVal !== 'number' || !Number.isFinite(result.priceVal) || result.priceVal <= 0) {
    throw new Error('Public property priceVal must be a positive finite number');
  }
  if (typeof result.areaVal !== 'number' || !Number.isFinite(result.areaVal) || result.areaVal <= 0) {
    throw new Error('Public property areaVal must be a positive finite number');
  }
  if (result.images !== undefined && (!Array.isArray(result.images) || result.images.length > 5)) {
    throw new Error('Public property images must be a list of at most five URLs');
  }
  return result;
}
function projectPublicRental(source) {
  const result = pickFields(source, RENTAL_PUBLIC_FIELDS);
  assertPublicShape(result, 'rentalId');
  if (typeof result.rent !== 'number' || !Number.isFinite(result.rent) || result.rent < 0) {
    throw new Error('Public rental rent must be a non-negative finite number');
  }
  if (typeof result.deposit !== 'number' || !Number.isFinite(result.deposit) || result.deposit < 0) {
    throw new Error('Public rental deposit must be a non-negative finite number');
  }
  if (result.imageUrls !== undefined && (!Array.isArray(result.imageUrls) || result.imageUrls.length > 5)) {
    throw new Error('Public rental imageUrls must be a list of at most five URLs');
  }
  return result;
}
module.exports = { PROPERTY_PUBLIC_FIELDS, RENTAL_PUBLIC_FIELDS, projectPublicProperty, projectPublicRental, isSafePublicImageUrl };
