const fs = require("node:fs");
const path = require("node:path");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require("@firebase/rules-unit-testing");
const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, addDoc, getDocs, query, where } = require("firebase/firestore");

const PROJECT_ID = "jlb-phase1-rules-test";
let testEnv;

const validProperty = (uid, role = "owner") => ({
  propertyId: "JLB-TEST-CREATE",
  sellerId: uid,
  ownerId: role === "owner" ? uid : null,
  agentId: role === "agent" ? uid : null,
  adminId: null,
  listedByRole: role,
  sellerName: "Test Seller",
  sellerPhone: "9876543210",
  title: "Test Property Listing",
  description: "A test property",
  district: "Palamu",
  block: "Hussainabad",
  panchayat: "",
  village: "Japla",
  khata: "",
  plot: "",
  category: "Land",
  classType: "General",
  area: "10 Decimal",
  areaVal: 10,
  areaUnit: "Decimal",
  price: "₹ 100000",
  priceVal: 100000,
  road: "Paved Road",
  roadDetails: "",
  facing: "North/East",
  landmark: "",
  image: "https://example.com/test.jpg",
  images: [],
  documents: [],
  sellerDeclarationAccepted: true,
  termsAccepted: true,
  privacyAccepted: true,
  disclaimerAccepted: true,
  platformRoleAccepted: true,
  acceptedAt: testEnv.firestore().FieldValue.serverTimestamp(),
  status: "pending",
  approvalStatus: "pending",
  verificationStatus: "pending-admin-review",
  verified: false,
  createdAt: testEnv.firestore().FieldValue.serverTimestamp(),
  updatedAt: testEnv.firestore().FieldValue.serverTimestamp(),
});

const validEnquiry = () => ({
  customerName: "Test Buyer",
  customerPhone: "9876543210",
  customerEmail: "",
  message: "",
  propertyDocId: "approved-plot-1",
  propertyId: "JLB-TEST-001",
  propertyTitle: "Test Plot",
  propertyLocation: "Japla, Palamu",
  propertyKhata: "",
  propertyPlot: "",
  sellerId: "",
  sellerName: "",
  sellerPhone: "",
  status: "new",
  source: "property_detail",
  consent: true,
  createdAt: testEnv.firestore().FieldValue.serverTimestamp(),
  updatedAt: testEnv.firestore().FieldValue.serverTimestamp(),
});

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: fs.readFileSync(path.join(__dirname, "../firestore.rules"), "utf8") },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "properties", "approved-plot-1"), {
      propertyId: "JLB-TEST-001", status: "approved", title: "Test Plot",
    });
    await setDoc(doc(db, "properties", "pending-plot-1"), {
      propertyId: "JLB-TEST-002", status: "pending", title: "Private Pending Plot",
    });
    await setDoc(doc(db, "admins", "admin-uid"), { active: true });
    await setDoc(doc(db, "admins", "inactive-admin-uid"), { active: false });
    await setDoc(doc(db, "owners", "active-owner"), { uid: "active-owner", role: "owner", active: true, status: "approved" });
    await setDoc(doc(db, "owners", "inactive-owner"), { uid: "inactive-owner", role: "owner", active: false, status: "pending" });
    await setDoc(doc(db, "agents", "approved-agent"), { uid: "approved-agent", role: "agent", active: true, status: "approved" });
    await setDoc(doc(db, "agents", "pending-agent"), { uid: "pending-agent", role: "agent", active: false, status: "pending" });
    await setDoc(doc(db, "users", "user-uid"), {
      uid: "user-uid", name: "Test User", phone: "9876543210",
      email: "user@example.com", createdAt: new Date(), updatedAt: new Date(),
    });
  });
});

after(async () => {
  await testEnv.cleanup();
});

describe("JLB Phase 1 high-security Firestore rules (review draft)", () => {
  it("allows public read of approved listing", async () => {
    await assertSucceeds(getDoc(doc(testEnv.unauthenticatedContext().firestore(), "properties/approved-plot-1")));
  });

  it("denies public read of pending listing", async () => {
    await assertFails(getDoc(doc(testEnv.unauthenticatedContext().firestore(), "properties/pending-plot-1")));
  });

  it("denies public unfiltered properties query", async () => {
    await assertFails(getDocs(collection(testEnv.unauthenticatedContext().firestore(), "properties")));
  });

  it("allows public approved-only properties query", async () => {
    const q = query(collection(testEnv.unauthenticatedContext().firestore(), "properties"), where("status", "==", "approved"));
    await assertSucceeds(getDocs(q));
  });

  it("denies any client write to admins collection", async () => {
    const db = testEnv.authenticatedContext("attacker").firestore();
    await assertFails(setDoc(doc(db, "admins/attacker"), { active: true }));
  });

  it("allows user to create own valid profile but denies role escalation", async () => {
    const db = testEnv.authenticatedContext("new-user").firestore();
    await assertSucceeds(setDoc(doc(db, "users/new-user"), {
      uid: "new-user", name: "New User", phone: "9876543210",
      email: "new@example.com", createdAt: testEnv.firestore().FieldValue.serverTimestamp(),
      updatedAt: testEnv.firestore().FieldValue.serverTimestamp(),
    }));
    await assertFails(updateDoc(doc(db, "users/new-user"), { role: "admin", updatedAt: testEnv.firestore().FieldValue.serverTimestamp() }));
  });

  it("allows active owner to create own pending property listing", async () => {
    const db = testEnv.authenticatedContext("active-owner").firestore();
    await assertSucceeds(setDoc(doc(db, "properties/JLB-TEST-CREATE"), validProperty("active-owner", "owner")));
  });

  it("allows approved agent to create own pending property listing", async () => {
    const db = testEnv.authenticatedContext("approved-agent").firestore();
    await assertSucceeds(setDoc(doc(db, "properties/JLB-TEST-CREATE"), validProperty("approved-agent", "agent")));
  });

  it("denies inactive owner and pending agent listing creation", async () => {
    await assertFails(setDoc(doc(testEnv.authenticatedContext("inactive-owner").firestore(), "properties/JLB-TEST-CREATE"), validProperty("inactive-owner", "owner")));
    await assertFails(setDoc(doc(testEnv.authenticatedContext("pending-agent").firestore(), "properties/JLB-TEST-CREATE"), validProperty("pending-agent", "agent")));
  });

  it("denies owner self-activation and role/UID spoofing in listing", async () => {
    const ownerDb = testEnv.authenticatedContext("active-owner").firestore();
    await assertFails(updateDoc(doc(ownerDb, "owners/active-owner"), { active: false, status: "pending" }));
    const spoofed = validProperty("someone-else", "owner");
    await assertFails(setDoc(doc(ownerDb, "properties/JLB-TEST-CREATE"), spoofed));
  });

  it("denies non-admin property create/update/delete", async () => {
    const db = testEnv.authenticatedContext("owner-uid").firestore();
    await assertFails(setDoc(doc(db, "properties/new-plot"), { status: "pending" }));
    await assertFails(updateDoc(doc(db, "properties/approved-plot-1"), { title: "Edited" }));
    await assertFails(deleteDoc(doc(db, "properties/approved-plot-1")));
  });

  it("allows active admin listing moderation and delete", async () => {
    const db = testEnv.authenticatedContext("admin-uid").firestore();
    await assertSucceeds(updateDoc(doc(db, "properties/pending-plot-1"), { status: "approved" }));
    await assertSucceeds(deleteDoc(doc(db, "properties/approved-plot-1")));
  });

  it("denies inactive admin moderation", async () => {
    const db = testEnv.authenticatedContext("inactive-admin-uid").firestore();
    await assertFails(updateDoc(doc(db, "properties/pending-plot-1"), { status: "approved" }));
  });

  it("allows exact valid public enquiry payload", async () => {
    await assertSucceeds(addDoc(collection(testEnv.unauthenticatedContext().firestore(), "propertyEnquiries"), validEnquiry()));
  });

  it("denies malformed enquiry and unexpected fields", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    const missingConsent = validEnquiry(); missingConsent.consent = false;
    await assertFails(addDoc(collection(db, "propertyEnquiries"), missingConsent));
    const extraField = validEnquiry(); extraField.admin = true;
    await assertFails(addDoc(collection(db, "propertyEnquiries"), extraField));
    const badPhone = validEnquiry(); badPhone.customerPhone = "123";
    await assertFails(addDoc(collection(db, "propertyEnquiries"), badPhone));
  });

  it("denies public enquiry read/update/delete", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "propertyEnquiries/private-enquiry"), { customerName: "Buyer" });
    });
    await assertFails(getDoc(doc(db, "propertyEnquiries/private-enquiry")));
    await assertFails(updateDoc(doc(db, "propertyEnquiries/private-enquiry"), { status: "closed" }));
    await assertFails(deleteDoc(doc(db, "propertyEnquiries/private-enquiry")));
  });

  it("allows pending public review create but denies approved self-publication", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    const review = { name: "Visitor", rating: 5, comment: "Very useful website", status: "pending", language: "hi", createdAt: testEnv.firestore().FieldValue.serverTimestamp() };
    await assertSucceeds(addDoc(collection(db, "siteReviews"), review));
    await assertFails(addDoc(collection(db, "siteReviews"), { ...review, status: "approved" }));
  });

  it("denies public reads of pending reviews", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "siteReviews/pending-review"), { status: "pending" });
    });
    await assertFails(getDoc(doc(testEnv.unauthenticatedContext().firestore(), "siteReviews/pending-review")));
  });
});
