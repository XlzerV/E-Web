import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import OrderForm from "@/components/OrderForm";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  white: "Blanc",
  black: "Noir",
  grey: "Gris",
};

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, Number(id)));

  if (!product || !product.active) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-900">
          ← Retour à la collection
        </Link>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 pb-10 lg:grid-cols-2">
        {/* Image */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="aspect-square overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-100">
            {product.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-neutral-300">
                No image
              </div>
            )}
          </div>
        </div>

        {/* Details + form */}
        <div>
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
            {CATEGORY_LABELS[product.category] ?? product.category}
          </span>
          <h1 className="mt-3 text-3xl font-black tracking-tight">{product.name}</h1>
          <p className="mt-2 text-neutral-600">{product.description}</p>
          <div className="mt-4 text-3xl font-bold">
            {product.price.toLocaleString("fr-DZ")} DA
          </div>

          <div className="my-6 h-px bg-neutral-200" />

          <div className="rounded-2xl border border-neutral-200 p-5 sm:p-6">
            <OrderForm product={product} />
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
