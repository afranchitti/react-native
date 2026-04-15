import { ObjectId } from "mongodb";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET(
  _request: Request,
  { params }: { params: Record<string, string> }
) {
  try {
    const product = await db
      .collection("products")
      .findOne({ _id: new ObjectId(params.id) });
    if (!product) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(product);
  } catch {
    return Response.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Record<string, string> }
) {
  const admin = await requireAdmin(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const { _id, ...update } = body;
    await db
      .collection("products")
      .updateOne({ _id: new ObjectId(params.id) }, { $set: update });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Record<string, string> }
) {
  const admin = await requireAdmin(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  try {
    await db.collection("products").deleteOne({ _id: new ObjectId(params.id) });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
