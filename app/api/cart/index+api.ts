import { ObjectId } from "mongodb";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/admin";
import type { Product } from "@/lib/types";

export async function GET(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const items = await db
      .collection("cart")
      .find({ userId: session.user.id })
      .toArray();

    // Populate product data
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
    return Response.json({ error: "Failed to fetch cart" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { productId, quantity = 1 } = await request.json();

    // If the product is already in the cart, increment quantity
    const existing = await db
      .collection("cart")
      .findOne({ userId: session.user.id, productId });

    if (existing) {
      await db
        .collection("cart")
        .updateOne(
          { _id: existing._id },
          { $inc: { quantity } }
        );
      return Response.json({ success: true });
    }

    await db.collection("cart").insertOne({
      userId: session.user.id,
      productId,
      quantity,
      addedAt: new Date().toISOString(),
    });
    return Response.json({ success: true }, { status: 201 });
  } catch {
    return Response.json({ error: "Failed to add to cart" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  // DELETE /api/cart (clear entire cart — used after checkout)
  try {
    await db.collection("cart").deleteMany({ userId: session.user.id });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Failed to clear cart" }, { status: 500 });
  }
}
