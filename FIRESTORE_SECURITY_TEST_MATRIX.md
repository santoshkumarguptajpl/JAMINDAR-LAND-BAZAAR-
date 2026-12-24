# Firestore Security Test Matrix — JAMINDAR LAND BAZAAR

**Status: PRE-DEPLOYMENT CHECKLIST. Emulator tests have not been executed. Do not publish rules to production based on this document alone.**

Target rules: `firestore.rules` on branch `security/agent-firebase-auth-migration`.

## Test setup
- Use Firebase Emulator Suite with a disposable test project/data set.
- Run tests against the rules file, never against production Firestore.
- Seed Admin profiles using emulator/admin SDK only; never via client signup.
- Use separate Auth UIDs for Admin, approved Agent, pending Agent, active Owner, pending Owner, Buyer, and anonymous visitor.
- Verify both document reads and collection queries. Firestore Rules are not filters: a query must prove every returned document satisfies the read rule.
- Keep real seller phone numbers, identity documents, and land paperwork out of test fixtures.

## Expected-deny cases (security critical)
| ID | Actor | Operation | Expected |
|---|---|---|---|
| D-01 | Anonymous | Read pending property | Deny |
| D-02 | Anonymous | Read approved property containing private contact/docs | Current rules allow document read; this is a schema/privacy blocker, not solved by rules |
| D-03 | Buyer | Read another buyer's user profile | Deny |
| D-04 | Any client | Create/update/delete admins/{uid} | Deny |
| D-05 | Pending Agent | Create property listing | Deny |
| D-06 | Approved Agent | Create property with sellerId != own UID | Deny |
| D-07 | Agent/Owner | Self-set active/status/verified/approval fields | Deny |
| D-08 | Agent/Owner | Update or delete property before edit policy is migrated | Deny |
| D-09 | Anonymous | Create enquiry with invalid phone, consent false, or status other than new | Deny |
| D-10 | Buyer | Read/update another user's enquiry | Deny |
| D-11 | Public | Create review with rating outside 1–5 or status approved | Deny |
| D-12 | Non-admin | Approve/reject agent or review | Deny |
| D-13 | Any client | Access unmatched collection/path | Deny |

## Expected-allow cases (workflow compatibility)
| ID | Actor | Operation | Expected |
|---|---|---|---|
| A-01 | Authenticated user | Create own profile with exact valid schema | Allow |
| A-02 | User | Update only allowed own profile fields | Allow |
| A-03 | New Agent | Create exact pending/inactive profile for own UID | Allow |
| A-04 | New Owner | Create exact pending/inactive profile for own UID | Allow |
| A-05 | Approved Agent | Create valid pending listing with own UID as agentId | Allow |
| A-06 | Active Owner | Create valid pending listing with own UID as ownerId | Allow |
| A-07 | Active Admin | Read and moderate agent/property/review/enquiry records | Allow |
| A-08 | Anonymous | Read approved property/rental/review documents | Allow |
| A-09 | Anonymous | Create valid public enquiry with consent and server timestamps | Allow |
| A-10 | Anonymous | Create valid pending review | Allow |

## Must resolve before production
1. **Public/private data split:** Firestore rules cannot hide selected fields within a readable document. Move seller phone, identity documents, title deeds, and private contact fields to restricted documents/collections. Public listing docs should contain only fields intended for every visitor.
2. **Property schema parity:** Compare the exact keys and types required by `validPropertyCreate` and `validRentalCreate` against every client form and write path. Strict exact-key rules can reject legacy forms.
3. **Admin query behavior:** Test the pending-agent query and all moderation queries against rules; rules do not filter query results.
4. **Email verification:** Firestore rules currently check profile `emailVerified` as a field only for initial profile shape; Firebase Auth verification is checked by the client page. Consider enforcing `request.auth.token.email_verified == true` for privileged user writes.
5. **Agent/Owner listing policy:** Decide whether listing creation requires verified Auth email and approved profile, and whether seller/owner association is separate from agent listing.
6. **Enquiry spam/rate limits:** Rules validate shape but cannot enforce reliable rate limiting. Add App Check and server-side abuse controls where appropriate.
7. **Timestamp semantics:** Confirm every client uses server timestamps matching `request.time`.
8. **Existing data:** Audit current documents before rules rollout; old docs may lack status/owner fields and become inaccessible or fail queries.
9. **Admin authority:** Seed `admins/{uid}` out-of-band with `active: true`; never add public admin registration.
10. **Automated tests:** Add and run Firebase Emulator tests for every case above and all current UI flows. Record command, result, and date before production rollout.

## Safe rollout
- Keep production rules unchanged.
- Test on emulator and a separate Firebase staging project.
- Verify agent signup, verification, approval, listing, enquiry, review, rental, and admin workflows.
- Inspect approved listing documents for private data.
- Deploy only after tests pass and a rollback copy is saved.
