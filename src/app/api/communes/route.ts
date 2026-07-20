import { COMMUNES, getCommunesByWilaya } from "@/lib/communes";

// Cache aggressively — this data changes very rarely.
export const revalidate = 86400;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const wilayaParam = searchParams.get("wilaya");

  if (wilayaParam) {
    const code = Number(wilayaParam);
    if (!Number.isFinite(code)) {
      return Response.json({ error: "Invalid wilaya code" }, { status: 400 });
    }
    const list = getCommunesByWilaya(code).map((c) => ({
      name: c.n,
      ar: c.a,
    }));
    return Response.json(
      { wilaya: code, communes: list },
      { headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" } }
    );
  }

  return Response.json(
    { count: COMMUNES.length },
    { headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" } }
  );
}
