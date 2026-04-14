import { db } from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/admin";
import type { Product } from "@/lib/types";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const featured = url.searchParams.get("featured");
  const isNew = url.searchParams.get("new");
  const search = url.searchParams.get("search");
  const sort = url.searchParams.get("sort") ?? "newest";
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "20"), 50);
  const skip = parseInt(url.searchParams.get("skip") ?? "0");

  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (featured === "true") filter.featured = true;
  if (isNew === "true") filter.isNew = true;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
  };

  try {
    const products = await db
      .collection<Product>("products")
      .find(filter)
      .sort(sortMap[sort] ?? sortMap.newest)
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db.collection("products").countDocuments(filter);
    return Response.json({ products, total });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const product = { ...body, createdAt: new Date().toISOString() };
    const result = await db.collection("products").insertOne(product);
    return Response.json({ _id: result.insertedId, ...product }, { status: 201 });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to create product" }, { status: 500 });
  }
}
