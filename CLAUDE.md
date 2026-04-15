# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

TechShop — a full-stack electronics e-commerce app. Built on Expo 55, expo-router v6, React 19.2, React Native 0.83 with the New Architecture enabled, and the React Compiler experiment active.

## Commands

```bash
npm start              # start Expo dev server (opens platform picker)
npm run ios            # build + launch iOS simulator
npm run android        # build + launch Android emulator
npm run web            # start targeting web
npm run lint           # ESLint via expo lint
npm run seed           # populate MongoDB with 24 products + 8 categories
npx tsc --noEmit       # type check

# Unit tests (Jest 29 + jest-expo + @testing-library/react-native)
npm test                        # run all tests
npm run test:unit               # unit tests only
npm run test:watch              # watch mode
npm run test:coverage           # with coverage report
jest --testPathPattern=CartCard  # run a single test file by name pattern

# E2E tests (Maestro — must be installed separately: https://maestro.mobile.dev)
npm run test:e2e                # all flows
npm run test:e2e:browse         # browse without login
npm run test:e2e:signin         # sign-in flow
npm run test:e2e:guest          # guest cart gate
npm run test:e2e:checkout       # add-to-cart → checkout
```

## Architecture

### Routing (expo-router v6)

All screens live under `app/`. The root `_layout.tsx` is a Stack that wraps all navigators and push-screens.

```
app/
  _layout.tsx              Root Stack — auth guard + CartCountProvider
  (auth)/                  Stack — sign-in / sign-up (headerShown: false)
  (tabs)/                  Tabs — home, search, cart, wishlist, profile
  product/[id].tsx         Product detail — pushed on top of tabs
  category/[slug].tsx      Category listing — pushed on top of tabs
  checkout/
    _layout.tsx            Checkout Stack (index → confirmation)
    index.tsx              Address form + order summary
    confirmation.tsx       Order confirmed
  (admin)/                 Stack + admin guard (product CRUD)
  api/                     Expo API Routes (server-side, never bundled to client)
```

New screens that push on top of tabs go directly in `app/`. New tab screens go in `app/(tabs)/`.

### Critical navigation rules

**Never conditionally return different component trees from a layout.** Layouts must always render their navigator (Stack/Tabs). Use an `absoluteFill` overlay for loading states instead of an early return — otherwise the navigator unmounts and remounts every time loading state changes, causing re-render loops.

```tsx
// ✅ correct — navigator always mounted
return (
  <>
    <Stack>...</Stack>
    {loading && <View style={StyleSheet.absoluteFill}><ActivityIndicator /></View>}
  </>
);

// ❌ wrong — Stack unmounts/remounts on every session re-check
if (loading) return <View><ActivityIndicator /></View>;
return <Stack>...</Stack>;
```

**Use the static `router` singleton, not `useRouter()`.** `useRouter()` may return a new object reference each render; adding it to a `useEffect` dep array causes the effect to re-fire every render.

```tsx
import { router } from "expo-router";  // ✅ stable singleton
// not: const router = useRouter();    // ❌ unstable ref
```

**Use primitive `useEffect` dependencies** to avoid re-fires when object references change without values changing:
- `session?.user?.id` instead of `session`
- `inAuthGroup` (boolean derived from `useSegments()`) instead of `segments`

### Path aliases

`@/` maps to the project root (configured in `tsconfig.json`). Use `@/lib/...`, `@/components/...`, etc.

### Styling

NativeWind v4 (Tailwind CSS for React Native). `global.css` is imported once in `app/_layout.tsx`. Tailwind scans `./app/**`, `./components/**`, and `./lib/**`. Dark mode works via `dark:` variants.

In the test environment (`NODE_ENV=test`), the Babel config switches `jsxImportSource` from `"nativewind"` to `"react"` and omits the NativeWind Babel plugin to keep Jest working.

### React Compiler

The React Compiler is enabled (`"reactCompiler": true` in `app.json`). Do **not** add `useMemo`, `useCallback`, or `React.memo` manually.

### Authentication (Better Auth)

**`lib/auth.ts`** (server only — imported exclusively by API routes)
- `betterAuth` instance backed by MongoDB (`DATABASE_URL`) via `better-auth/adapters/mongodb`
- Google OAuth via `socialProviders.google`
- `expo()` plugin with `trustedOrigins` including `myapp://` and `exp://` wildcards

**`lib/auth-client.ts`** (client)
- `createAuthClient` from `better-auth/react` with `expoClient` plugin (SecureStore session)

**Auth guard in `app/_layout.tsx`**
- Unauthenticated users can browse freely; only checkout redirects to sign-in
- Session present + in auth group → `router.replace("/")`

**Google OAuth redirect URI** to register in Google Cloud Console:
- Dev: `http://localhost:8081/api/auth/callback/google`

### Data layer

**`lib/db.ts`** — MongoDB client singleton (server-only)

**`lib/types.ts`** — All TypeScript domain types (`Product`, `Category`, `CartItem`, `WishlistItem`, `Order`, etc.)

**`lib/api-client.ts`** — Client-side typed fetch helper; automatically includes the Better Auth session cookie from SecureStore in every request.

**`lib/admin.ts`** — Server-only helpers: `requireAuth(request)` and `requireAdmin(request)`. Admin status is checked against the `ADMIN_EMAILS` env var (comma-separated).

### Cart context

`lib/cart-context.tsx` uses **two separate contexts** — `CartCountContext` (number) and `CartSetContext` (setter function) — to prevent unnecessary re-renders:

- `useCartCount()` — use in components that **read** the count (e.g. `HomeScreen` badge, `CartTabIcon`)
- `useSetCartCount()` — use in components that only **write** the count (e.g. cart/wishlist/product screens)

Using `useCartCount()` in a write-only component subscribes it to count changes and causes extra re-renders.

### API Routes

All routes live under `app/api/`. They authenticate via `requireAuth` / `requireAdmin`.

| Route | Methods | Description |
|---|---|---|
| `/api/products` | GET, POST | List/search products; POST requires admin |
| `/api/products/[id]` | GET, PUT, DELETE | Single product; PUT/DELETE require admin |
| `/api/categories` | GET | All categories |
| `/api/cart` | GET, POST, DELETE | User cart |
| `/api/cart/[itemId]` | PUT, DELETE | Update qty / remove item |
| `/api/wishlist` | GET, POST | User wishlist |
| `/api/wishlist/[productId]` | DELETE | Remove from wishlist |
| `/api/orders` | GET, POST | User orders |
| `/api/orders/[id]` | GET | Single order |
| `/api/user/profile` | PUT | Update name/image |
| `/api/user/is-admin` | GET | Returns `{ isAdmin: boolean }` |

### Admin section

`app/(admin)/` is guarded by `(admin)/_layout.tsx` which calls `/api/user/is-admin` and redirects non-admins. Set `ADMIN_EMAILS` in `.env` to grant access.

### Metro bundler / server-only modules

`lib/auth.ts` and `lib/db.ts` are server-only — imported only by API routes. **`lib/auth.native.ts`** stubs `lib/auth.ts` for iOS/Android client builds via Metro's platform-file preference.

`@opentelemetry/api` (pulled in by better-auth's instrumentation) is stubbed for client bundles via `metro.config.js` → `resolveRequest` → `stubs/opentelemetry-api.js`.

### Testing

Tests live in `__tests__/unit/`. Jest is configured with `jest-expo` preset (jest 29 — do not upgrade to jest 30, it is incompatible with `jest-expo@55`).

**Key patterns:**
- `jest.mock()` is Babel-hoisted above `const` declarations. Use `jest.fn()` directly inside the factory and `jest.requireMock()` to get typed references after import.
- `expo/src/winter` is stubbed via `moduleNameMapper` in `jest.config.js` to avoid a jest-expo + Jest 29 incompatibility with WinterCG globals.
- Screens using NativeWind render fine in tests because `babel.config.js` switches to plain React JSX in `NODE_ENV=test`.

### Platform-specific files

Use `.web.ts` / `.ios.ts` / `.android.ts` for platform overrides. `.native.ts` matches both iOS and Android.

### Environment variables

Copy `.env.example` to `.env`. `EXPO_PUBLIC_` prefixed vars are inlined into the client bundle; all others are server-only.

| Variable | Description |
|---|---|
| `DATABASE_URL` | MongoDB Atlas connection string |
| `BETTER_AUTH_URL` | Server base URL (default: `http://localhost:8081`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `ADMIN_EMAILS` | Comma-separated admin emails |
| `EXPO_PUBLIC_API_URL` | API base URL used by the client |
