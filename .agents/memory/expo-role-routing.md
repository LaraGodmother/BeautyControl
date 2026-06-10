---
name: Expo role-based routing
description: Pattern for multi-role apps (admin/professional/client) in Expo Router without URL conflicts
---

## Rule
For multi-role Expo Router apps, use named segment folders (not groups) for each role's tab layout:
- `app/(tabs)/index.tsx` → auth router, reads AsyncStorage user role, redirects to `/admin`, `/professional`, or `/client`
- `app/auth/_layout.tsx` → REQUIRED; without it Expo Router lists files as `auth/login` and `auth/register` separately and warns "No route named auth exists"
- `app/admin/_layout.tsx`, `app/professional/_layout.tsx`, `app/client/_layout.tsx` → each has its own Tabs layout
- `app/_layout.tsx` → use plain `<Stack screenOptions={{ headerShown: false }} />` with NO explicit Screen names; listing them causes "No route named X exists" warnings when groups don't match exactly

**Why:** Expo Router groups `(group)` are URL-transparent; two groups with `index.tsx` both map to `/` and conflict. Named segments (`admin/`, `professional/`) produce distinct URLs (`/admin`, `/professional`) without conflicts.

**How to apply:** Always create an `_layout.tsx` inside each named folder (auth, admin, professional, client). Never add `Stack.Screen name="auth"` in the root layout unless `auth` has its own `_layout.tsx`.
