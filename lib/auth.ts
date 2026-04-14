import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { expo } from "@better-auth/expo";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.DATABASE_URL!);
const db = client.db();

// Server-side Better Auth instance.
// Backed by MongoDB via DATABASE_URL in .env.
export const auth = betterAuth({
  // BETTER_AUTH_URL is required so the OAuth callback URL is built correctly.
  // In dev this is http://localhost:8081; override in .env for production.
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:8081",
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [expo()],
  trustedOrigins: [
    // Production deep-link scheme (defined in app.json)
    "myapp://",
    // Dev: Expo Go uses exp:// with your local IP
    ...(process.env.NODE_ENV === "development"
      ? [
          "exp://",
          "exp://**",
          "exp://192.168.*.*:*/**",
          "exp://10.0.*.*:*/**",
        ]
      : []),
  ],
});
