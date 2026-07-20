import { db } from "@/db";
import { products } from "@/db/schema";
import { desc, eq, and } from "drizzle-orm";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  { key: "white", label: "Blanc", swatch: "bg-white border-neutral-300" },
  { key: "black", label: "Noir", swatch: "bg-neutral-900" },
  { key: "grey", label: "Gris", swatch: "bg-neutral-400" },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const active = CATEGORIES.some((c) => c.key === category) ? category : undefined;

  const rows = await db
    .select()
    .from(products)
    .where(
      active
        ? and(eq(products.active, true), eq(products.category, active))
        : eq(products.active, true)
    )
    .orderBy(desc(products.createdAt));

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-neutral-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_55%)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 sm:py-28">
          <span className="rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-white/80">
            🇩🇿 Livraison partout en Algérie — 58 wilayas
          </span>
          <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
            Le t-shirt essentiel, <span className="text-neutral-400">réinventé.</span>
          </h1>
          <p className="max-w-xl text-lg text-neutral-300">
            Coton premium, coupe parfaite. Trois couleurs intemporelles : Blanc, Noir et Gris.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="#collection"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-200"
            >
              Voir la collection
            </Link>
            <span className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white/90">
              Paiement à la livraison
            </span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-8 text-center sm:grid-cols-4">
          {[
            { icon: "🚚", t: "Livraison à domicile", s: "Toutes les wilayas" },
            { icon: "💵", t: "Paiement à la livraison", s: "Cash on delivery" },
            { icon: "🧵", t: "Coton premium", s: "Confort assuré" },
            { icon: "↩️", t: "Échange facile", s: "Satisfaction garantie" },
          ].map((f) => (
            <div key={f.t} className="flex flex-col items-center gap-1">
              <span className="text-2xl">{f.icon}</span>
              <span className="text-sm font-semibold text-neutral-900">{f.t}</span>
              <span className="text-xs text-neutral-500">{f.s}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Category filter */}
      <section id="collection" className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Notre collection</h2>
            <p className="text-sm text-neutral-500">Choisissez votre couleur.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/#collection"
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                !active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-300 text-neutral-700 hover:border-neutral-900"
              }`}
            >
              Tous
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c.key}
                href={`/?category=${c.key}#collection`}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  active === c.key
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-300 text-neutral-700 hover:border-neutral-900"
                }`}
              >
                <span className={`h-3 w-3 rounded-full border ${c.swatch}`} />
                {c.label}
              </Link>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-16 text-center text-neutral-500">
            Aucun produit disponible pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {rows.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
