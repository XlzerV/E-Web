import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = ["white", "black", "grey"];

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const [row] = await db.select().from(products).where(eq(products.id, Number(id)));
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ product: row });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid body" }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (body.name !== undefined) patch.name = String(body.name);
  if (body.description !== undefined) patch.description = String(body.description);
  if (body.category !== undefined) {
    if (!VALID_CATEGORIES.includes(body.category)) {
      return Response.json({ error: "Invalid category" }, { status: 400 });
    }
    patch.category = body.category;
  }
  if (body.price !== undefined) patch.price = Number(body.price);
  if (body.image !== undefined) patch.image = String(body.image);
  if (body.sizes !== undefined && Array.isArray(body.sizes)) patch.sizes = body.sizes;
  if (body.active !== undefined) patch.active = Boolean(body.active);

  const [updated] = await db
    .update(products)
    .set(patch)
    .where(eq(products.id, Number(id)))
    .returning();

  if (!updated) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ product: updated });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  await db.delete(products).where(eq(products.id, Number(id)));
  return Response.json({ ok: true });
}
