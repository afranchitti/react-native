import { MongoClient } from "mongodb";

// Reuse a single MongoClient across hot-reloads in dev (same pattern as lib/auth.ts).
const client = new MongoClient(process.env.DATABASE_URL!);
export const db = client.db();
