# BeautyControl

A full SaaS mobile app for beauty salons, barbershops, and aesthetic clinics. Multi-tenant system with 3 user roles (Admin, Professional, Client), scheduling/calendar, real-time chat, financial reports, service management with profit margins, professional calculator/notes, and 4-language i18n (PT/EN/FR/ES).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native), Expo Router, AsyncStorage
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mobile/` — Expo mobile app (main product)
- `artifacts/mobile/contexts/` — AuthContext, I18nContext, SalonContext
- `artifacts/mobile/app/(tabs)/` — root auth router (redirects by role)
- `artifacts/mobile/app/auth/` — login + register screens
- `artifacts/mobile/app/admin/` — Admin tabs (dashboard, agenda, clients, services, financial, settings)
- `artifacts/mobile/app/professional/` — Professional tabs (agenda, calculator, notes, notifications)
- `artifacts/mobile/app/client/` — Client tabs (home, book, appointments, chat)
- `artifacts/mobile/constants/colors.ts` — Rose/pink beauty theme (light + dark)

## Architecture decisions

- AsyncStorage for all persistence (no backend needed for initial release)
- 3-role system: admin (salon owner), professional (staff), client (customer)
- Multi-tenant: every data object has a `tenantId` field for future server isolation
- i18n via context with PT/EN/FR/ES translations baked in — no external service needed
- Role-based routing: `(tabs)/index.tsx` reads auth state and redirects to the correct tab group

## Product

- **Admin**: Full dashboard with revenue KPIs, agenda management with status updates, client CRM, service CRUD with profit margin calculator, financial reports with PDF/Excel export (demo), salon settings with language/color picker and professional invite code
- **Professional**: Personal agenda view, service commission calculator, client notes (3 categories), push notification center
- **Client**: Salon homepage with service browsing, 4-step booking wizard (service → professional → date/time → confirm), appointment history with cancel, real-time chat with salon/professionals

## User preferences

- Language: Portuguese (PT-BR) default, 4-language support
- Theme: Premium black/gold luxury aesthetic (#0F0F0F background, #D4B06A gold)
- Logo: assets/images/logo.png (gold lotus on black)
- Demo accounts (password: 123456): admin@beauty.com, lucia@beauty.com, carlos@beauty.com, maria@email.com
- Professional invite code: BEAUTY2024

## Gotchas

- Auth routing is in `app/(tabs)/index.tsx` — it redirects to `/auth/login` or the appropriate role group
- The `app/auth/_layout.tsx` is required for Expo Router to recognize the `auth` group
- All role route groups (`admin`, `professional`, `client`) have their own Tabs layout
- `expo-linear-gradient` is used extensively — already in package.json
- `KeyboardAvoidingView` in `client/chat.tsx` is imported from `react-native-keyboard-controller`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
