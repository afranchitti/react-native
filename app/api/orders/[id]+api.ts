import { ObjectId } from "mongodb";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/admin";

export async function GET(
  request: Request,
  { params }: { params: Record<string, string> }
) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const order = await db
      .collection("orders")
      .findOne({ _id: new ObjectId(params.id), userId: session.user.id });
    if (!order) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(order);
  } catch {
    return Response.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
