const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {
  initializeTestEnvironment, assertSucceeds, assertFails
} = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = require('firebase/firestore');

const PROJECT_ID = 'jlb-phase89-auth-approval-test';
let env;

const profile = (uid, role) => ({
  uid, name: 'Synthetic Test Account', phone: '0000000000',
  email: 'synthetic@example.test', role, active: false, status: 'pending',
  emailVerified: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp()
});

const property = (uid, role) => ({
  propertyId: 'SYNTH-PHASE89-LISTING', sellerId: uid,
  ownerId: role === 'owner' ? uid : null,
  agentId: role === 'agent' ? uid : null, adminId: null, listedByRole: role,
  sellerName: 'Synthetic Seller', sellerPhone: '0000000000',
  title: 'Synthetic test listing', description: 'Fixture only',
  district: 'Test District', block: 'Test Block', panchayat: '',
  village: 'Test Village', khata: '', plot: '', category: 'Land',
  classType: 'General', area: '10 Decimal', areaVal: 10, areaUnit: 'Decimal',
  price: '100000', priceVal: 100000, road: 'Test Road', roadDetails: '',
  facing: 'North', landmark: '', image: 'https://example.test/test.jpg',
  images: [], documents: [], sellerDeclarationAccepted: true,
  termsAccepted: true, privacyAccepted: true, disclaimerAccepted: true,
  platformRoleAccepted: true, acceptedAt: serverTimestamp(),
  status: 'pending', approvalStatus: 'pending',
  verificationStatus: 'pending-admin-review', verified: false,
  createdAt: serverTimestamp(), updatedAt: serverTimestamp()
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: fs.readFileSync(path.join(__dirname, '../firestore.rules'), 'utf8') }
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    await setDoc(doc(ctx.firestore(), 'admins/synthetic-admin'), { active: true });
  });
});

after(async () => { if (env) await env.cleanup(); });

describe('Phase 89 synthetic registration and Admin approval lifecycle', () => {
  it('self-registration creates only pending inactive owner profile', async () => {
    const db = env.authenticatedContext('synthetic-owner').firestore();
    await assertSucceeds(setDoc(doc(db, 'owners/synthetic-owner'), profile('synthetic-owner', 'owner')));
    const snap = await getDoc(doc(db, 'owners/synthetic-owner'));
    assert.equal(snap.data().active, false);
    assert.equal(snap.data().status, 'pending');
    assert.equal(snap.data().emailVerified, false);
  });

  it('owner cannot self-approve or promote own profile', async () => {
    const db = env.authenticatedContext('synthetic-owner').firestore();
    await assertSucceeds(setDoc(doc(db, 'owners/synthetic-owner'), profile('synthetic-owner', 'owner')));
    await assertFails(updateDoc(doc(db, 'owners/synthetic-owner'), {
      active: true, status: 'approved', emailVerified: true, updatedAt: serverTimestamp()
    }));
  });

  it('trusted active Admin can approve owner; approved owner can create only pending listing', async () => {
    const ownerDb = env.authenticatedContext('synthetic-owner').firestore();
    await assertSucceeds(setDoc(doc(ownerDb, 'owners/synthetic-owner'), profile('synthetic-owner', 'owner')));
    const adminDb = env.authenticatedContext('synthetic-admin').firestore();
    await assertSucceeds(updateDoc(doc(adminDb, 'owners/synthetic-owner'), {
      active: true, status: 'approved', emailVerified: true, updatedAt: serverTimestamp()
    }));
    await assertSucceeds(setDoc(doc(ownerDb, 'properties/SYNTH-PHASE89-LISTING'), property('synthetic-owner', 'owner')));
    const listing = await getDoc(doc(adminDb, 'properties/SYNTH-PHASE89-LISTING'));
    assert.equal(listing.data().status, 'pending');
    assert.equal(listing.data().verified, false);
  });

  it('unapproved owner cannot create a listing', async () => {
    const db = env.authenticatedContext('synthetic-owner').firestore();
    await assertSucceeds(setDoc(doc(db, 'owners/synthetic-owner'), profile('synthetic-owner', 'owner')));
    await assertFails(setDoc(doc(db, 'properties/SYNTH-PHASE89-LISTING'), property('synthetic-owner', 'owner')));
  });

  it('self-registration creates only pending inactive agent profile', async () => {
    const db = env.authenticatedContext('synthetic-agent').firestore();
    await assertSucceeds(setDoc(doc(db, 'agents/synthetic-agent'), profile('synthetic-agent', 'agent')));
    const snap = await getDoc(doc(db, 'agents/synthetic-agent'));
    assert.equal(snap.data().active, false);
    assert.equal(snap.data().status, 'pending');
  });

  it('agent cannot self-approve; Admin approval unlocks agent listing intake as pending', async () => {
    const agentDb = env.authenticatedContext('synthetic-agent').firestore();
    await assertSucceeds(setDoc(doc(agentDb, 'agents/synthetic-agent'), profile('synthetic-agent', 'agent')));
    await assertFails(updateDoc(doc(agentDb, 'agents/synthetic-agent'), {
      active: true, status: 'approved', emailVerified: true, updatedAt: serverTimestamp()
    }));
    const adminDb = env.authenticatedContext('synthetic-admin').firestore();
    await assertSucceeds(updateDoc(doc(adminDb, 'agents/synthetic-agent'), {
      active: true, status: 'approved', emailVerified: true, updatedAt: serverTimestamp()
    }));
    await assertSucceeds(setDoc(doc(agentDb, 'properties/SYNTH-PHASE89-LISTING'), property('synthetic-agent', 'agent')));
    const listing = await getDoc(doc(adminDb, 'properties/SYNTH-PHASE89-LISTING'));
    assert.equal(listing.data().status, 'pending');
    assert.equal(listing.data().verified, false);
  });

  it('client cannot create or modify admin provisioning records', async () => {
    const db = env.authenticatedContext('synthetic-attacker').firestore();
    await assertFails(setDoc(doc(db, 'admins/synthetic-attacker'), { active: true }));
    await assertFails(updateDoc(doc(db, 'admins/synthetic-admin'), { active: false }));
  });
});
