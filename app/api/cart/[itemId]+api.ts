import { ObjectId } from "mongodb";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/admin";

export async function PUT(
  request: Request,
  { params }: { params: Record<string, string> }
) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { quantity } = await request.json();
    if (quantity < 1) return Response.json({ error: "Invalid quantity" }, { status: 400 });

    await db
      .collection("cart")
      .updateOne(
        { _id: new ObjectId(params.itemId), userId: session.user.id },
        { $set: { quantity } }
      );
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Failed to update cart item" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Record<string, string> }
) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await db
      .collection("cart")
      .deleteOne({ _id: new ObjectId(params.itemId), userId: session.user.id });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Failed to remove cart item" }, { status: 500 });
  }
}
