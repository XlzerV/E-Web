import Link from "next/link";
import type { Product } from "@/db/schema";

const CATEGORY_LABELS: Record<string, string> = {
  white: "Blanc",
  black: "Noir",
  grey: "Gris",
};

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-square overflow-hidden bg-neutral-100">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-neutral-300">
            No image
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-neutral-700 shadow-sm">
          {CATEGORY_LABELS[product.category] ?? product.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-neutral-900">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{product.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-neutral-900">
            {product.price.toLocaleString("fr-DZ")} DA
          </span>
          <span className="rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white transition group-hover:bg-neutral-700">
            Commander
          </span>
        </div>
      </div>
    </Link>
  );
}
