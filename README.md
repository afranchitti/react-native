# React Native — Demo

A full-stack React Native app built with Expo, featuring email/password and Google OAuth authentication backed by MongoDB.

**Stack:** Expo 54 · React Native 0.81 · React 19 · expo-router · Better Auth · MongoDB · NativeWind v4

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
| `EXPO_PUBLIC_API_URL`  | API base URL used by the client (default: `http://localhost:8081`) |

### 3. Set up Google OAuth

In [Google Cloud Console](https://console.cloud.google.com/apis/dashboard) → Credentials → OAuth client ID, add the following redirect URI:

```
http://localhost:8081/api/auth/callback/google
```

### 4. Start the app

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
  _layout.tsx            # root navigator + auth guard
  index.tsx              # protected home screen
  (auth)/
    sign-in.tsx          # email/password + Google sign-in
    sign-up.tsx          # email/password + Google sign-up
  api/auth/[...auth]+api.ts  # Better Auth server handler
lib/
  auth.ts                # server-only: Better Auth instance (MongoDB)
  auth.native.ts         # Metro stub — prevents server code entering native bundle
  auth-client.ts         # client: auth hooks and methods
```

## Authentication

- **Email/password** sign-up and sign-in
- **Google OAuth** via browser redirect (handled by the `@better-auth/expo` plugin)
- Sessions stored encrypted on-device with `expo-secure-store`
- Auth guard in `app/_layout.tsx` redirects unauthenticated users to sign-in and authenticated users away from auth screens

## Useful commands

```bash
npm run lint       # ESLint
npx tsc --noEmit   # type check
```
