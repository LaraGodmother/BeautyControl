---
name: BeautyControl multi-tenant architecture
description: How salon isolation, salon codes, and user registration work in BeautyControl AsyncStorage-based multi-tenant system
---

## Rule
- Salon codes are BC-XXXXXX (e.g. BC-847291) generated on admin registration
- AsyncStorage keys: `salons_registry` (Salon[]), `registered_users` (User+password[]), `current_user` (User)
- Demo salon seeded automatically if `salons_registry` is empty
- Admin registration: creates Salon, generates salonCode, stores in `salons_registry`, links user to `salon.id` as tenantId
- Pro/client registration: validates salonCode against `salons_registry`, joins that salon's tenantId
- Demo code for testing: BC-847291 (Beauty Studio Premium)

**Why:** AsyncStorage-first architecture; no backend needed for initial release. Multi-tenant isolation by tenantId on all data objects.

**How to apply:** Any new data entity must include `tenantId` field. All queries must filter by `user.tenantId`. The `salonCode` on User is only set for admin role (it's their salon's code to share).
