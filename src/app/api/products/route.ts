import { db } from "@/db";
import { products } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = ["white", "black", "grey"];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const all = searchParams.get("all"); // admin view

  const rows = await db.select().from(products).orderBy(desc(products.createdAt));
  let filtered = rows;
  if (!all) {
    filtered = filtered.filter((p) => p.active);
  }
  if (category && VALID_CATEGORIES.includes(category)) {
    filtered = filtered.filter((p) => p.category === category);
  }
  return Response.json({ products: filtered });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid body" }, { status: 400 });

  const { name, description, category, price, image, sizes, active } = body;
  if (!name || !VALID_CATEGORIES.includes(category)) {
    return Response.json(
      { error: "Name and a valid category (white/black/grey) are required" },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(products)
    .values({
      name: String(name),
      description: String(description || ""),
      category,
      price: Number(price) || 1600,
      image: String(image || ""),
      sizes: Array.isArray(sizes) && sizes.length ? sizes : ["S", "M", "L", "XL", "XXL"],
      active: active !== false,
    })
    .returning();

  return Response.json({ product: created }, { status: 201 });
}


