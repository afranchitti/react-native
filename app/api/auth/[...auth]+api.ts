import { auth } from "@/lib/auth";

// Mount the Better Auth handler on all /api/auth/* routes.
// expo-router API Routes handle both GET and POST automatically.
const handler = auth.handler;
export { handler as GET, handler as POST };
