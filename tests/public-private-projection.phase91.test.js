const assert = require('node:assert/strict');
const { projectPublicProperty, projectPublicRental } = require('../scripts/public-listing-projection');

const property = {
  propertyId: 'SYNTH-91-PROP', title: 'Synthetic phase 91 listing',
  description: 'Public demo content', district: 'Test District', block: 'Test Block',
  panchayat: 'Test Panchayat', village: 'Test Village', category: 'Residential',
  classType: 'General', area: '8 Decimal', areaVal: 8, areaUnit: 'Decimal',
  price: '₹ 80000', priceVal: 80000, road: 'Sample road', roadDetails: '',
  facing: 'North', landmark: 'Test landmark', image: 'https://example.test/plot.jpg',
  images: [], createdAt: '2026-12-25', updatedAt: '2026-12-25',
  // Synthetic malicious/private additions must never cross the public projection.
  sellerPhone: '0000000000', sellerEmail: 'synthetic@example.test',
  exactAddress: 'PRIVATE-EXACT-ADDRESS', khata: 'PRIVATE-KHATA',
  plot: 'PRIVATE-PLOT', documents: ['PRIVATE-DOCUMENT-URL'],
  ownerId: 'PRIVATE-OWNER-UID', agentId: 'PRIVATE-AGENT-UID',
  adminId: 'PRIVATE-ADMIN-UID', status: 'approved', approvalStatus: 'approved',
  verificationStatus: 'admin-approved', verified: true,
  consentAudit: { internal: true }, arbitrarySecret: 'SHOULD-NOT-LEAK'
};
const rental = {
  rentalId: 'SYNTH-91-RENT', type: 'House', title: 'Synthetic rental',
  description: 'Public sample', district: 'Test District', location: 'Public locality',
  locality: 'Public area', rent: 6000, deposit: 12000, area: '500 Sq Ft',
  furnishing: 'Unfurnished', parking: 'Not specified', availableFrom: '2027-01-01',
  image: 'https://example.test/home.jpg', imageUrls: [],
  createdAt: '2026-12-25', updatedAt: '2026-12-25',
  contactName: 'PRIVATE-CONTACT', contactPhone: '0000000000',
  address: 'PRIVATE-EXACT-ADDRESS', ownerId: 'PRIVATE-OWNER-UID',
  agentId: 'PRIVATE-AGENT-UID', adminId: 'PRIVATE-ADMIN-UID',
  status: 'approved', approvalStatus: 'approved', verificationStatus: 'admin-approved',
  verified: true, privateNotes: 'PRIVATE-NOTE', arbitrarySecret: 'SHOULD-NOT-LEAK'
};
describe('Phase 91 synthetic public/private projection regression', () => {
  it('projects only allowlisted property fields despite injected private/approval data', () => {
    const result = projectPublicProperty(property);
    for (const secret of ['sellerPhone','sellerEmail','exactAddress','khata','plot','documents',
      'ownerId','agentId','adminId','status','approvalStatus','verificationStatus','verified',
      'consentAudit','arbitrarySecret']) assert.equal(secret in result, false, secret);
    assert.equal(result.title, property.title);
    assert.equal(result.priceVal, property.priceVal);
  });
  it('projects only allowlisted rental fields and excludes private contact/address/flags', () => {
    const result = projectPublicRental(rental);
    for (const secret of ['contactName','contactPhone','address','ownerId','agentId','adminId',
      'status','approvalStatus','verificationStatus','verified','privateNotes','arbitrarySecret'])
      assert.equal(secret in result, false, secret);
    assert.equal(result.rent, rental.rent);
  });
  it('does not treat client-forged approval as permission to publish', () => {
    const result = projectPublicProperty({ ...property, status:'approved', approvalStatus:'approved', verified:true });
    assert.equal('status' in result, false);
    assert.equal('approvalStatus' in result, false);
    assert.equal('verified' in result, false);
    // Projection is data shaping only. Trusted Admin/server authorization is a separate gate.
  });
});
