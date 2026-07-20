import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getWilaya } from "@/lib/wilayas";
import { findCommune } from "@/lib/communes";
import { submitToEcomDz } from "@/lib/ecomdz";

export const dynamic = "force-dynamic";

// Admin: list all orders
export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
  return Response.json({ orders: rows });
}

// Public: create an order
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });

  const {
    productId,
    size,
    quantity,
    fullName,
    phone,
    wilayaCode,
    municipality,
    address,
    notes,
  } = body;

  // Validation
  if (!fullName || String(fullName).trim().length < 3) {
    return Response.json({ error: "Full name is required" }, { status: 400 });
  }
  if (!phone || !/^0[5-7][0-9]{8}$/.test(String(phone).replace(/\s/g, ""))) {
    return Response.json(
      { error: "A valid Algerian phone number is required (e.g. 0550123456)" },
      { status: 400 }
    );
  }
  const wCode = Number(wilayaCode);
  const wilaya = getWilaya(wCode);
  if (!wilaya) return Response.json({ error: "Please select a wilaya" }, { status: 400 });
  if (!municipality || String(municipality).trim().length < 2) {
    return Response.json({ error: "Municipality (commune) is required" }, { status: 400 });
  }
  const commune = findCommune(wCode, String(municipality));
  if (!commune) {
    return Response.json(
      { error: "Municipality is not valid for the selected wilaya" },
      { status: 400 }
    );
  }
  if (!address || String(address).trim().length < 5) {
    return Response.json({ error: "A detailed address is required" }, { status: 400 });
  }

  const [product] = await db.select().from(products).where(eq(products.id, Number(productId)));
  if (!product || !product.active) {
    return Response.json({ error: "Product not available" }, { status: 400 });
  }
  if (!product.sizes.includes(size)) {
    return Response.json({ error: "Please select a valid size" }, { status: 400 });
  }

  const qty = Math.max(1, Math.min(20, Number(quantity) || 1));
  const total = product.price * qty;
  const reference = `SB-${Date.now().toString(36).toUpperCase()}-${Math.floor(
    Math.random() * 1000
  )}`;

  const canonicalMunicipality = commune.n;

  // Submit to Ecom-dz delivery (best-effort)
  const delivery = await submitToEcomDz({
    reference,
    fullName: String(fullName).trim(),
    phone: String(phone).replace(/\s/g, ""),
    wilayaCode: wCode,
    municipality: canonicalMunicipality,
    address: String(address).trim(),
    total,
    productName: product.name,
    quantity: qty,
    notes: notes ? String(notes) : "",
  });

  const [created] = await db
    .insert(orders)
    .values({
      reference,
      productId: product.id,
      productName: product.name,
      size,
      quantity: qty,
      unitPrice: product.price,
      total,
      fullName: String(fullName).trim(),
      phone: String(phone).replace(/\s/g, ""),
      wilayaCode: wCode,
      wilayaName: wilaya.name,
      municipality: canonicalMunicipality,
      address: String(address).trim(),
      notes: notes ? String(notes) : "",
      status: "pending",
      deliveryTracking: delivery.tracking,
      deliveryStatus: delivery.message,
    })
    .returning();

  return Response.json(
    { order: created, delivery: { success: delivery.success, message: delivery.message } },
    { status: 201 }
  );
}
