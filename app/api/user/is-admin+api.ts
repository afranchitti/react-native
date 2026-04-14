import { requireAuth } from "@/lib/admin";

export async function GET(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ isAdmin: false });

  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  return Response.json({ isAdmin: adminEmails.includes(session.user.email) });
}
