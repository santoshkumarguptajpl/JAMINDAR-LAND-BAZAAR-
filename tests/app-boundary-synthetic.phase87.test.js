const assert = require('node:assert/strict');
const { projectPublicProperty, projectPublicRental } = require('../scripts/public-listing-projection');

const privateProperty = {
  propertyId: 'SYNTH-PROPERTY-87', title: 'Synthetic listing title',
  description: 'Synthetic safe description', district: 'Test District',
  block: 'Test Block', village: 'Test Village', category: 'Land',
  classType: 'General', area: '10 Decimal', areaVal: 10, areaUnit: 'Decimal',
  price: '100000', priceVal: 100000, road: 'Test Road', facing: 'North',
  image: 'https://example.test/synthetic.jpg', images: [],
  sellerPhone: '0000000000', exactAddress: 'Synthetic exact address',
  khata: 'SYNTH-KHATA', plot: 'SYNTH-PLOT', documents: ['synthetic-doc'],
  ownerId: 'synthetic-owner', agentId: 'synthetic-agent', adminId: 'synthetic-admin',
  consentAudit: { synthetic: true }, status: 'approved',
  approvalStatus: 'approved', verificationStatus: 'admin-approved', verified: true
};
const privateRental = {
  rentalId: 'SYNTH-RENTAL-87', type: 'House', title: 'Synthetic rental title',
  description: 'Synthetic rental description', district: 'Test District',
  location: 'Test Locality', locality: 'Test Area', rent: 5000, deposit: 10000,
  area: '500 Sq Ft', furnishing: 'Unfurnished', parking: 'Unknown',
  availableFrom: '2027-01-01', image: 'https://example.test/rental.jpg',
  imageUrls: [], contactName: 'Synthetic Contact', contactPhone: '0000000000',
  address: 'Synthetic private address', ownerId: 'synthetic-owner',
  agentId: 'synthetic-agent', adminId: 'synthetic-admin',
  privateNotes: 'Synthetic private note', status: 'approved',
  approvalStatus: 'approved', verificationStatus: 'admin-approved', verified: true
};

describe('Phase 87 synthetic application boundary checks (no live data)', () => {
  it('public property output excludes contact, parcel identifiers, document and internal IDs', () => {
    const result = projectPublicProperty(privateProperty);
    for (const field of ['sellerPhone', 'exactAddress', 'khata', 'plot', 'documents',
      'ownerId', 'agentId', 'adminId', 'consentAudit']) assert.equal(field in result, false, field);
  });

  it('public rental output excludes contact, exact address, private notes and internal IDs', () => {
    const result = projectPublicRental(privateRental);
    for (const field of ['contactName', 'contactPhone', 'address', 'privateNotes',
      'ownerId', 'agentId', 'adminId']) assert.equal(field in result, false, field);
  });

  it('client-supplied approval flags never become public projection fields', () => {
    for (const input of [privateProperty, privateRental]) {
      const result = input.propertyId ? projectPublicProperty(input) : projectPublicRental(input);
      for (const field of ['status', 'approvalStatus', 'verificationStatus', 'verified']) {
        assert.equal(field in result, false, field);
      }
    }
  });

  it('projection helper is not a publication authorization: source flags remain client data', () => {
    const forged = { ...privateProperty, status: 'approved', verified: true,
      approvalStatus: 'approved', verificationStatus: 'admin-approved' };
    const result = projectPublicProperty(forged);
    assert.equal(result.propertyId, 'SYNTH-PROPERTY-87');
    assert.equal('verified' in result, false);
    // Test asserts field-shaping only; trusted server/Admin approval must authorize actual writes.
  });
});
