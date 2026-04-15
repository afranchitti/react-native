import { db } from "@/lib/db";
import { requireAuth } from "@/lib/admin";
import type { ShippingAddress } from "@/lib/types";

const TAX_RATE = 0.08;
const FREE_SHIPPING_THRESHOLD = 99;
const SHIPPING_COST = 9.99;

export async function GET(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const orders = await db
      .collection("orders")
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray();
    return Response.json(orders);
  } catch {
    return Response.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await requireAuth(request);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { shippingAddress }: { shippingAddress: ShippingAddress } =
      await request.json();

    // Fetch the user's cart
    const cartItems = await db
      .collection("cart")
      .find({ userId: session.user.id })
      .toArray();

    if (cartItems.length === 0) {
      return Response.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Fetch product details for each cart item
    const { ObjectId } = await import("mongodb");
    const productIds = cartItems.map((i) => new ObjectId(i.productId));
    const products = await db
      .collection("products")
      .find({ _id: { $in: productIds } })
      .toArray();
    const productMap = Object.fromEntries(
      products.map((p) => [p._id.toString(), p])
    );

    const items = cartItems.map((item) => {
      const product = productMap[item.productId];
      return {
        productId: item.productId,
        name: product?.name ?? "Unknown",
        price: product?.price ?? 0,
        image: product?.images?.[0] ?? "",
        quantity: item.quantity,
      };
    });

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const tax = parseFloat((subtotal * TAX_RATE).toFixed(2));
    const total = parseFloat((subtotal + shipping + tax).toFixed(2));

    const order = {
      userId: session.user.id,
      items,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax,
      shipping,
      total,
      status: "pending" as const,
      shippingAddress,
      createdAt: new Date().toISOString(),
    };

    const result = await db.collection("orders").insertOne(order);

    // Clear the cart after successful order
    await db.collection("cart").deleteMany({ userId: session.user.id });

    return Response.json(
      { _id: result.insertedId.toString(), ...order },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to create order" }, { status: 500 });
  }
}
