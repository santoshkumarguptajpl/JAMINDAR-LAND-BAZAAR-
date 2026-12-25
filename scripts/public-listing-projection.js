/**
 * Synthetic/testable public listing projection builder.
 * Not wired to current index.html or migration. Use only after owner policy,
 * source-schema inventory, and coordinated client/rules review.
 */
const PROPERTY_PUBLIC_FIELDS = Object.freeze([
  'propertyId','title','description','district','block','panchayat','village',
  'category','classType','area','areaVal','areaUnit','price','priceVal',
  'road','roadDetails','facing','landmark','image','images','status',
  'approvalStatus','verificationStatus','verified','createdAt','updatedAt'
]);
const RENTAL_PUBLIC_FIELDS = Object.freeze([
  'rentalId','type','title','description','district','location','locality',
  'rent','deposit','area','furnishing','parking','availableFrom','image',
  'imageUrls','status','approvalStatus','verificationStatus','verified',
  'createdAt','updatedAt'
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
function assertApproved(projection, idField) {
  if (projection.status !== 'approved' || projection.approvalStatus !== 'approved') {
    throw new Error('Only admin-approved listings can be projected publicly');
  }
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
  assertApproved(result, 'propertyId');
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
  assertApproved(result, 'rentalId');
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
module.exports = { PROPERTY_PUBLIC_FIELDS, RENTAL_PUBLIC_FIELDS, projectPublicProperty, projectPublicRental };
