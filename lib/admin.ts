// Server-only helper. Only imported by API routes.
import { auth } from "@/lib/auth";

/** Returns the session if the request comes from an admin user, null otherwise. */
export async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return null;

  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  return adminEmails.includes(session.user.email) ? session : null;
}

/** Returns the session if the user is authenticated, null otherwise. */
export async function requireAuth(request: Request) {
  return auth.api.getSession({ headers: request.headers });
}
