import { db } from "@/lib/db";
import { requireAuth } from "@/lib/admin";

export async function DELETE(
  request: Request,
  { params }: { params: Record<string, string> }
) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await db.collection("wishlist").deleteOne({
      userId: session.user.id,
      productId: params.productId,
    });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Failed to remove from wishlist" }, { status: 500 });
  }
}
