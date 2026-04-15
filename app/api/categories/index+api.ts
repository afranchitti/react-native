import { db } from "@/lib/db";

export async function GET() {
  try {
    const categories = await db
      .collection("categories")
      .find({})
      .sort({ name: 1 })
      .toArray();
    return Response.json(categories);
  } catch {
    return Response.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
