import { db } from "@/db";
import { admins } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSessionToken, setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return Response.json({ error: "Email and password are required" }, { status: 400 });
  }

  const email = String(body.email).trim().toLowerCase();
  const [admin] = await db.select().from(admins).where(eq(admins.email, email));

  if (!admin || !verifyPassword(String(body.password), admin.passwordHash)) {
    return Response.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const token = createSessionToken(admin.id, admin.email);
  await setSessionCookie(token);
  return Response.json({ ok: true, email: admin.email });
}
