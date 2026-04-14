# TechShop — React Native Demo

A full-stack electronics e-commerce app built with Expo, featuring email/password and Google OAuth authentication, a product catalog, cart, wishlist, checkout, and an admin panel — all backed by MongoDB.

**Stack:** Expo 55 · React Native 0.83 · React 19.2 · expo-router v6 · Better Auth · MongoDB · NativeWind v4

---

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in your values in `.env`:

| Variable               | Description                                                        |
| ---------------------- | ------------------------------------------------------------------ |
| `DATABASE_URL`         | MongoDB Atlas connection string                                    |
| `BETTER_AUTH_URL`      | Base URL of the server (default: `http://localhost:8081`)          |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID                                             |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret                                         |
| `ADMIN_EMAILS`         | Comma-separated list of admin email addresses                      |
| `EXPO_PUBLIC_API_URL`  | API base URL used by the client (default: `http://localhost:8081`) |

### 3. Set up Google OAuth

In [Google Cloud Console](https://console.cloud.google.com/apis/dashboard) → Credentials → OAuth client ID, add the following redirect URI:

```
http://localhost:8081/api/auth/callback/google
```

### 4. Seed the database (optional)

```bash
npm run seed
```

Populates MongoDB with 24 products and 8 categories.

### 5. Start the app

```bash
npm start        # opens platform picker
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # web browser
```

---

## Project structure

```
app/
  _layout.tsx              Root Stack — auth guard + CartCountProvider
  (auth)/                  Sign-in / sign-up screens
  (tabs)/                  Home, Search, Cart, Wishlist, Profile tabs
  product/[id].tsx         Product detail (pushed on top of tabs)
  category/[slug].tsx      Category listing (pushed on top of tabs)
  checkout/
    _layout.tsx            Checkout Stack
    index.tsx              Address form + order summary
    confirmation.tsx       Order confirmed
  (admin)/                 Admin panel — product CRUD (guarded)
  api/                     Expo API Routes (server-side only)
lib/
  auth.ts                  Server-only: Better Auth instance (MongoDB)
  auth.native.ts           Metro stub — prevents server code entering native bundle
  auth-client.ts           Client: auth hooks and methods (SecureStore sessions)
  api-client.ts            Typed fetch helper — auto-attaches session cookie
  cart-context.tsx         Split cart count context (read/write consumers separated)
  db.ts                    Server-only: MongoDB client singleton
  types.ts                 All TypeScript domain types
  admin.ts                 Server-only: requireAuth / requireAdmin helpers
```

## Features

- **Auth** — Email/password sign-up and sign-in; Google OAuth via browser redirect (`@better-auth/expo` plugin); sessions stored encrypted with `expo-secure-store`
- **Browsing** — Unauthenticated users can browse the full catalog freely; sign-in is only required at checkout
- **Cart & Wishlist** — Persisted server-side per user; cart count badge synced across tabs via a split context
- **Checkout** — Address form → order summary → confirmation flow in its own nested Stack
- **Admin panel** — Product CRUD (create, edit, delete, toggle featured/new) behind an admin guard; grant access via `ADMIN_EMAILS` env var

## Testing

```bash
npm test                        # run all unit tests
npm run test:unit               # unit tests only
npm run test:watch              # watch mode
npm run test:coverage           # with coverage report
jest --testPathPattern=CartCard  # run a single test file

# E2E (requires Maestro: https://maestro.mobile.dev)
npm run test:e2e                # all flows
npm run test:e2e:browse         # browse without login
npm run test:e2e:signin         # sign-in flow
npm run test:e2e:guest          # guest cart gate
npm run test:e2e:checkout       # add-to-cart → checkout
```

## Useful commands

```bash
npm run lint       # ESLint
npx tsc --noEmit   # type check
npm run seed       # seed MongoDB with products and categories
```
