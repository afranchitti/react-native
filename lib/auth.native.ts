// Metro platform stub — used for iOS and Android client bundles ONLY.
// The real auth server (lib/auth.ts) runs inside the Expo API Routes Node.js process.
// Client code must never call auth methods directly — use lib/auth-client.ts instead.
import type { betterAuth } from "better-auth";

export const auth = null as unknown as ReturnType<typeof betterAuth>;
