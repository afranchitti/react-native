import { db } from "@/lib/db";
import { requireAuth } from "@/lib/admin";

export async function PUT(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name, image } = await request.json();
    const update: Record<string, string> = {};
    if (name) update.name = name.trim();
    if (image) update.image = image.trim();

    if (Object.keys(update).length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    await db
      .collection("user")
      .updateOne({ id: session.user.id }, { $set: update });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
