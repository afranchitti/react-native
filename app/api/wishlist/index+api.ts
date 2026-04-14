import { ObjectId } from "mongodb";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/admin";
import type { Product } from "@/lib/types";

export async function GET(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const items = await db
      .collection("wishlist")
      .find({ userId: session.user.id })
      .sort({ addedAt: -1 })
      .toArray();

    const productIds = items.map((i) => new ObjectId(i.productId));
    const products = await db
      .collection("products")
      .find({ _id: { $in: productIds } })
      .toArray();

    const productMap = Object.fromEntries(products.map((p) => [p._id.toString(), p]));
    const populated = items.map((item) => ({
      ...item,
      product: productMap[item.productId] ?? null,
    }));

    return Response.json(populated);
  } catch {
    return Response.json({ error: "Failed to fetch wishlist" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { productId } = await request.json();

    const existing = await db
      .collection("wishlist")
      .findOne({ userId: session.user.id, productId });

    if (existing) return Response.json({ success: true }); // already saved

    await db.collection("wishlist").insertOne({
      userId: session.user.id,
      productId,
      addedAt: new Date().toISOString(),
    });
    return Response.json({ success: true }, { status: 201 });
  } catch {
    return Response.json({ error: "Failed to add to wishlist" }, { status: 500 });
  }
}
