# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Frontend Masters React Native course project. Expo 54 app using file-based routing via `expo-router`, React 19, React Native 0.81 with the New Architecture enabled, and the React Compiler experiment active.

## Commands

```bash
npm start              # start Expo dev server (opens platform picker)
npm run ios            # start targeting iOS simulator
npm run android        # start targeting Android emulator
npm run web            # start targeting web
npm run lint           # ESLint via expo lint
npx tsc --noEmit       # type check
```

There is no test runner configured yet.

## Architecture

### Routing (expo-router)

All screens live under `app/`. The router is file-based:

- `app/_layout.tsx` — root Stack navigator; owns the auth guard (see Auth below)
- `app/index.tsx` — protected home screen (requires a session)
- `app/(auth)/` — unauthenticated route group (`sign-in.tsx`, `sign-up.tsx`); its own Stack with no header
- `app/api/auth/[...auth]+api.ts` — Expo API Route that mounts the Better Auth handler at `/api/auth/*`

New screens go in `app/`. Nested groups use `(groupName)/` folders.

### Path aliases

`@/` maps to the project root (configured in `tsconfig.json`). Use `@/lib/...`, `@/components/...`, etc. instead of relative paths.

### Styling

NativeWind v4 (Tailwind CSS for React Native). Use `className` on any React Native primitive. `global.css` is imported once in `app/_layout.tsx`. Tailwind is scanned from `./app/**` — add `./components/**` etc. to `tailwind.config.js` if you add styled components outside `app/`.

Dark mode works via `dark:` variants; the app respects the system colour scheme (`userInterfaceStyle: "automatic"` in `app.json`).

### React Compiler

The React Compiler is enabled (`"reactCompiler": true` in `app.json`). Do **not** add `useMemo`, `useCallback`, or `React.memo` manually — the compiler handles memoisation automatically.

### Authentication (Better Auth)

Two modules handle auth — one server-side, one client-side:

**`lib/auth.ts`** (server only — imported exclusively by the API route)
- `betterAuth` instance backed by MongoDB (`DATABASE_URL` in `.env`) via `better-auth/adapters/mongodb`
- `baseURL` reads `BETTER_AUTH_URL` (defaults to `http://localhost:8081`) — required for OAuth callback URL construction
- `expo()` plugin handles Expo-specific trusted-origin logic and deep-link support
- `trustedOrigins` includes `myapp://` (production) and `exp://` wildcards (dev)
- Google OAuth configured via `socialProviders.google` using `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`

**`lib/auth-client.ts`** (client — imported by any screen)
- `createAuthClient` from `better-auth/react`; base URL defaults to `http://localhost:8081`
- `expoClient` plugin stores session cookies in `expo-secure-store` (encrypted)
- Override `EXPO_PUBLIC_API_URL` in `.env` for staging/production backends

**Auth guard in `app/_layout.tsx`**
- Calls `authClient.useSession()` on every render
- While `isPending` → shows a full-screen spinner (session is hydrating from SecureStore)
- No session + not in `(auth)` group → `router.replace("/(auth)/sign-in")`
- Session exists + in `(auth)` group → `router.replace("/")`

**Google OAuth redirect URI** (must be registered in Google Cloud Console):
- Development: `http://localhost:8081/api/auth/callback/google`
- Production: `https://<your-domain>/api/auth/callback/google`

**Database**
- MongoDB Atlas; connection string in `DATABASE_URL` env var
- No migration step needed — MongoDB creates collections on first write

### Metro bundler / server-only modules

`lib/auth.ts` is server-only (imports `mongodb` and connects to the database). Metro must never bundle it for iOS/Android client builds.

**`lib/auth.native.ts`** — a typed stub (`export const auth = null as ...`). Metro prefers `.native.ts` over `.ts` for iOS/Android builds, so any import of `@/lib/auth` in the client bundle resolves to this stub automatically. Client code must use `@/lib/auth-client` instead.

### Platform-specific files

Use the `.web.ts` / `.ios.ts` / `.android.ts` extension convention for platform overrides. `.native.ts` matches both iOS and Android (see Metro section above for a concrete example).

### Environment variables

Copy `.env.example` to `.env` and fill in real values. The `.env` file is git-ignored. Variables prefixed `EXPO_PUBLIC_` are inlined into the client bundle at build time; all others are server-only and safe for secrets.
