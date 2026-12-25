const assert = require('node:assert/strict');
const {
  projectPublicProperty,
  projectPublicRental,
  isSafePublicImageUrl
} = require('../scripts/public-listing-projection');

const propertyFixture = (extra = {}) => ({
  propertyId: 'SYNTH-PROP-001', title: 'Synthetic public plot', description: 'Sample only',
  district: 'Synthetic District', block: 'Sample Block', panchayat: '', village: 'Sample Village',
  category: 'Residential', classType: 'General', area: '10 Decimal', areaVal: 10,
  areaUnit: 'Decimal', price: '₹ 100000', priceVal: 100000, road: 'Sample Road',
  roadDetails: '', facing: 'North', landmark: 'Sample Landmark',
  image: 'https://example.test/public-image.jpg', images: [],
  status: 'approved', approvalStatus: 'approved', verificationStatus: 'admin-approved',
  verified: false, createdAt: '2026-12-25T00:00:00Z', updatedAt: '2026-12-25T00:00:00Z',
  sellerPhone: '0000000000', sellerEmail: 'synthetic@example.test',
  khata: 'PRIVATE-KHATA', plot: 'PRIVATE-PLOT', ownerId: 'synthetic-owner-uid',
  agentId: 'synthetic-agent-uid', adminId: 'synthetic-admin-uid',
  documents: ['https://example.test/private-deed.pdf'], exactAddress: 'Private sample address',
  consentAudit: { accepted: true }, ...extra
});
const rentalFixture = (extra = {}) => ({
  rentalId: 'SYNTH-RENT-001', type: 'House', title: 'Synthetic rental home',
  description: 'Sample only', district: 'Synthetic District', location: 'Sample locality',
  locality: 'Sample area', rent: 5000, deposit: 10000, area: '500 Sq Ft',
  furnishing: 'Unfurnished', parking: 'Not specified', availableFrom: '2027-01-01',
  image: 'https://example.test/rental-image.jpg', imageUrls: [],
  status: 'approved', approvalStatus: 'approved', verificationStatus: 'admin-approved',
  verified: false, createdAt: '2026-12-25T00:00:00Z', updatedAt: '2026-12-25T00:00:00Z',
  contactName: 'Private Contact', contactPhone: '0000000000',
  ownerId: 'synthetic-owner-uid', agentId: 'synthetic-agent-uid',
  adminId: 'synthetic-admin-uid', address: 'Private exact address',
  privateNotes: 'Synthetic internal note', ...extra
});
describe('public listing projection helper (synthetic fixtures only)', () => {
  it('strips private property contact, parcel, authorization and document fields', () => {
    const result = projectPublicProperty(propertyFixture());
    for (const key of ['sellerPhone','sellerEmail','khata','plot','ownerId','agentId',
      'adminId','documents','exactAddress','consentAudit']) assert.equal(key in result, false);
    assert.equal(result.propertyId, 'SYNTH-PROP-001');
    for (const key of ['status','approvalStatus','verificationStatus','verified']) assert.equal(key in result, false);
  });
  it('strips private rental contact, exact address and authorization fields', () => {
    const result = projectPublicRental(rentalFixture());
    for (const key of ['contactName','contactPhone','ownerId','agentId','adminId',
      'address','privateNotes']) assert.equal(key in result, false);
    assert.equal(result.rentalId, 'SYNTH-RENT-001');
  });
  it('never copies client-controlled approval or verification flags into public output', () => {
    const property = projectPublicProperty(propertyFixture({status:'approved',approvalStatus:'approved',verified:true}));
    const rental = projectPublicRental(rentalFixture({status:'approved',approvalStatus:'approved',verified:true}));
    for (const key of ['status','approvalStatus','verificationStatus','verified']) {
      assert.equal(key in property, false);
      assert.equal(key in rental, false);
    }
    // This helper only shapes fields; trusted server/Admin authorization must gate publication.
  });
  it('rejects invalid property price/area and invalid rental rent/deposit', () => {
    assert.throws(() => projectPublicProperty(propertyFixture({priceVal:-1})), /priceVal/);
    assert.throws(() => projectPublicProperty(propertyFixture({areaVal:0})), /areaVal/);
    assert.throws(() => projectPublicRental(rentalFixture({rent:NaN})), /rent/);
    assert.throws(() => projectPublicRental(rentalFixture({deposit:-2})), /deposit/);
  });
  it('rejects malformed IDs, titles, and overlong image lists', () => {
    assert.throws(() => projectPublicProperty(propertyFixture({propertyId:''})), /identifier/);
    assert.throws(() => projectPublicRental(rentalFixture({title:'No'})), /title/);
    assert.throws(() => projectPublicProperty(propertyFixture({images:Array(6).fill('https://example.test/img')})), /five/);
    assert.throws(() => projectPublicRental(rentalFixture({imageUrls:Array(6).fill('https://example.test/img')})), /five/);
  });
  it('accepts HTTPS image URLs and rejects insecure or local destinations', () => {
    assert.equal(isSafePublicImageUrl('https://example.test/photo.jpg'), true);
    for (const url of ['http://example.test/photo.jpg', 'javascript:alert(1)',
      'https://localhost/photo.jpg', 'https://127.0.0.1/photo.jpg',
      'https://192.168.1.10/photo.jpg', 'https://user:pass@example.test/photo.jpg']) {
      assert.equal(isSafePublicImageUrl(url), false, url);
    }
  });
  it('rejects unsafe image URLs from public projection fields', () => {
    assert.throws(() => projectPublicProperty(propertyFixture({image:'http://example.test/a.jpg'})), /safe HTTPS/);
    assert.throws(() => projectPublicProperty(propertyFixture({images:['https://example.test/a.jpg','javascript:alert(1)']})), /safe HTTPS/);
    assert.throws(() => projectPublicRental(rentalFixture({imageUrls:['https://localhost/a.jpg']})), /safe HTTPS/);
  });
  it('does not mutate the source object', () => {
    const source = propertyFixture();
    const before = JSON.stringify(source);
    projectPublicProperty(source);
    assert.equal(JSON.stringify(source), before);
  });
});
