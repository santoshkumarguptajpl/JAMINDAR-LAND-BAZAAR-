const fs = require("node:fs");
const path = require("node:path");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require("@firebase/rules-unit-testing");
const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where } = require("firebase/firestore");

const PROJECT_ID = "jlb-phase2-proposal-rules-test";
let testEnv;

const publicProperty = (id, status = "approved") => ({
  propertyId: id,
  title: "Public test listing",
  description: "Public-safe summary only",
  district: "Palamu",
  block: "Hussainabad",
  panchayat: "",
  village: "Japla",
  category: "Land",
  classType: "General",
  area: "10 Decimal",
  areaVal: 10,
  areaUnit: "Decimal",
  price: "₹ 100000",
  priceVal: 100000,
  road: "Paved Road",
  roadDetails: "",
  facing: "North",
  landmark: "",
  image: "https://example.com/public.jpg",
  images: [],
  status,
  approvalStatus: status,
  verificationStatus: status === "approved" ? "admin-approved" : "pending-admin-review",
  verified: false,
  createdAt: new Date(),
  updatedAt: new Date(),
});

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync(path.join(__dirname, "../firestore.rules.phase2-proposal"), "utf8"),
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "properties/public-approved"), publicProperty("public-approved", "approved"));
    await setDoc(doc(db, "properties/public-pending"), publicProperty("public-pending", "pending"));
    await setDoc(doc(db, "propertyPrivate/owner-record"), {
      ownerId: "owner-1", agentId: "agent-1", sellerPhone: "9876543210", documents: [],
    });
    await setDoc(doc(db, "propertyPrivate/other-owner-record"), {
      ownerId: "owner-2", agentId: "agent-2", sellerPhone: "9876543211", documents: [],
    });
    await setDoc(doc(db, "rentalPrivate/rental-owner-record"), {
      ownerId: "owner-1", agentId: "agent-1", contactPhone: "9876543210",
    });
    await setDoc(doc(db, "admins/admin-1"), { active: true });
    await setDoc(doc(db, "admins/inactive-admin"), { active: false });
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

describe("Phase 2 public/private Rules proposal (isolated draft)", () => {
  it("allows anonymous read of approved public property projection", async () => {
    await assertSucceeds(getDoc(doc(testEnv.unauthenticatedContext().firestore(), "properties/public-approved")));
  });

  it("denies anonymous read of pending public property projection", async () => {
    await assertFails(getDoc(doc(testEnv.unauthenticatedContext().firestore(), "properties/public-pending")));
  });

  it("allows approved-only public property query", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    const q = query(collection(db, "properties"), where("status", "==", "approved"));
    await assertSucceeds(getDocs(q));
  });

  it("denies anonymous reads of private property and rental records", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, "propertyPrivate/owner-record")));
    await assertFails(getDoc(doc(db, "rentalPrivate/rental-owner-record")));
  });

  it("allows owner to read own private property and rental records", async () => {
    const db = testEnv.authenticatedContext("owner-1").firestore();
    await assertSucceeds(getDoc(doc(db, "propertyPrivate/owner-record")));
    await assertSucceeds(getDoc(doc(db, "rentalPrivate/rental-owner-record")));
  });

  it("denies owner access to another owner's private record", async () => {
    const db = testEnv.authenticatedContext("owner-1").firestore();
    await assertFails(getDoc(doc(db, "propertyPrivate/other-owner-record")));
  });

  it("allows assigned agent to read private record", async () => {
    const db = testEnv.authenticatedContext("agent-1").firestore();
    await assertSucceeds(getDoc(doc(db, "propertyPrivate/owner-record")));
  });

  it("denies unrelated agent access to private record", async () => {
    const db = testEnv.authenticatedContext("agent-3").firestore();
    await assertFails(getDoc(doc(db, "propertyPrivate/owner-record")));
  });

  it("allows active admin to read private data", async () => {
    const db = testEnv.authenticatedContext("admin-1").firestore();
    await assertSucceeds(getDoc(doc(db, "propertyPrivate/owner-record")));
    await assertSucceeds(getDoc(doc(db, "rentalPrivate/rental-owner-record")));
  });

  it("denies inactive admin access to private data", async () => {
    const db = testEnv.authenticatedContext("inactive-admin").firestore();
    await assertFails(getDoc(doc(db, "propertyPrivate/owner-record")));
  });

  it("denies non-admin create/update/delete of public projection", async () => {
    const db = testEnv.authenticatedContext("owner-1").firestore();
    await assertFails(setDoc(doc(db, "properties/new-public"), publicProperty("new-public")));
    await assertFails(updateDoc(doc(db, "properties/public-approved"), { title: "Changed by owner" }));
    await assertFails(deleteDoc(doc(db, "properties/public-approved")));
  });

  it("denies non-admin create/update/delete of private records", async () => {
    const db = testEnv.authenticatedContext("owner-1").firestore();
    await assertFails(setDoc(doc(db, "propertyPrivate/new-private"), { ownerId: "owner-1" }));
    await assertFails(updateDoc(doc(db, "propertyPrivate/owner-record"), { sellerPhone: "1111111111" }));
    await assertFails(deleteDoc(doc(db, "propertyPrivate/owner-record")));
  });

  it("allows active admin to create a public projection with the allowlisted shape", async () => {
    const db = testEnv.authenticatedContext("admin-1").firestore();
    await assertSucceeds(setDoc(doc(db, "properties/admin-created"), publicProperty("admin-created")));
  });

  it("rejects public projection with private fields or invalid numeric values", async () => {
    const db = testEnv.authenticatedContext("admin-1").firestore();
    await assertFails(setDoc(doc(db, "properties/leaky-public"), {
      ...publicProperty("leaky-public"), sellerPhone: "9876543210",
    }));
    await assertFails(setDoc(doc(db, "properties/invalid-price"), {
      ...publicProperty("invalid-price"), priceVal: -1,
    }));
  });

  it("rejects a public projection carrying any known private seller/parcel/document fields", async () => {
    const db = testEnv.authenticatedContext("admin-1").firestore();
    const privateFields = [
      { sellerPhone: "9876543210" },
      { sellerEmail: "seller@example.test" },
      { contactPhone: "9876543210" },
      { exactAddress: "House 12, private lane" },
      { khata: "KH-PRIVATE-1" },
      { plot: "PL-PRIVATE-2" },
      { documents: ["https://example.test/private-id.pdf"] },
      { identityDocumentUrl: "https://example.test/id.pdf" },
      { internalNotes: "Owner requested confidential handling" },
      { agentId: "agent-private-uid" },
      { ownerPhone: "9876543210" },
      { adminId: "admin-private-uid" },
    ];
    for (let i = 0; i < privateFields.length; i++) {
      await assertFails(setDoc(
        doc(db, `properties/private-field-${i}`),
        { ...publicProperty(`private-field-${i}`), ...privateFields[i] }
      ));
    }
  });

  it("denies unknown collections by default", async () => {
    const db = testEnv.authenticatedContext("admin-1").firestore();
    await assertFails(setDoc(doc(db, "unreviewedCollection/test"), { value: true }));
    await assertFails(getDoc(doc(db, "unreviewedCollection/test")));
  });
});
