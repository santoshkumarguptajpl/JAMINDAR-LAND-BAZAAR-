const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = require('firebase/firestore');

const PROJECT_ID = 'jlb-phase90-publication-boundary-test';
let env;
const approvedFixture = {
  propertyId: 'PHASE90-APPROVED', sellerId: 'synthetic-owner',
  sellerName: 'Synthetic owner', sellerPhone: '0000000000',
  title: 'Approved synthetic listing', district: 'Test District',
  status: 'approved', approvalStatus: 'approved',
  verificationStatus: 'admin-approved', verified: true,
  createdAt: serverTimestamp(), updatedAt: serverTimestamp()
};
const pendingFixture = {
  propertyId: 'PHASE90-PENDING', sellerId: 'synthetic-owner',
  sellerName: 'Synthetic owner', sellerPhone: '0000000000',
  title: 'Pending synthetic listing', district: 'Test District',
  status: 'pending', approvalStatus: 'pending',
  verificationStatus: 'pending-admin-review', verified: false,
  createdAt: serverTimestamp(), updatedAt: serverTimestamp()
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: fs.readFileSync(path.join(__dirname, '../firestore.rules'), 'utf8') }
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'admins/synthetic-admin'), { active: true });
    await setDoc(doc(db, 'properties/PHASE90-APPROVED'), approvedFixture);
    await setDoc(doc(db, 'properties/PHASE90-PENDING'), pendingFixture);
  });
});
after(async () => { if (env) await env.cleanup(); });

describe('Phase 90 synthetic trusted publication boundary', () => {
  it('anonymous/public visitor can read approved listing only', async () => {
    const db = env.unauthenticatedContext().firestore();
    const approved = await assertSucceeds(getDoc(doc(db, 'properties/PHASE90-APPROVED')));
    assert.equal(approved.data().status, 'approved');
    await assertFails(getDoc(doc(db, 'properties/PHASE90-PENDING')));
  });
  it('seller cannot flip pending listing to approved or verified', async () => {
    const db = env.authenticatedContext('synthetic-owner').firestore();
    await assertFails(updateDoc(doc(db, 'properties/PHASE90-PENDING'), {
      status: 'approved', approvalStatus: 'approved',
      verificationStatus: 'admin-approved', verified: true,
      updatedAt: serverTimestamp()
    }));
  });
  it('trusted active Admin can publish; public read opens only after approval status changes', async () => {
    const admin = env.authenticatedContext('synthetic-admin').firestore();
    await assertSucceeds(updateDoc(doc(admin, 'properties/PHASE90-PENDING'), {
      status: 'approved', approvalStatus: 'approved',
      verificationStatus: 'admin-approved', verified: true,
      updatedAt: serverTimestamp()
    }));
    const publicDb = env.unauthenticatedContext().firestore();
    const listing = await assertSucceeds(getDoc(doc(publicDb, 'properties/PHASE90-PENDING')));
    assert.equal(listing.data().status, 'approved');
    assert.equal(listing.data().verified, true);
  });
  it('client cannot create Admin provisioning or publish as Admin', async () => {
    const client = env.authenticatedContext('synthetic-attacker').firestore();
    await assertFails(setDoc(doc(client, 'admins/synthetic-attacker'), { active: true }));
    await assertFails(setDoc(doc(client, 'properties/PHASE90-CLIENT-ADMIN'), {
      ...approvedFixture, propertyId: 'PHASE90-CLIENT-ADMIN', adminId: 'synthetic-attacker',
      listedByRole: 'admin', status: 'approved', approvalStatus: 'approved',
      verificationStatus: 'admin-approved', verified: true
    }));
  });
});
