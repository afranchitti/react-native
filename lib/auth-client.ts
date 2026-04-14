import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";

// Client-side Better Auth instance.
// EXPO_PUBLIC_API_URL can be overridden in .env for staging / production.
// In development, Expo API Routes are served on the same origin (localhost:8081).
export const authClient = createAuthClient({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8081",
  plugins: [
    expoClient({
      // Must match the "scheme" in app.json
      scheme: "myapp",
      storagePrefix: "myapp",
      // expo-secure-store: encrypts session cookies on device
      storage: SecureStore,
    }),
  ],
});
