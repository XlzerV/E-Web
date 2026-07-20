import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-900 text-sm font-black tracking-tight text-white">
            SB
          </span>
          <span className="text-lg font-bold tracking-tight">SB Store</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-neutral-600">
          <Link href="/#collection" className="hover:text-neutral-900">
            Collection
          </Link>
        </nav>
      </div>
    </header>
  );
}
