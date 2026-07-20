export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-xs font-black text-white">
                SB
              </span>
              <span className="font-bold">SB Store</span>
            </div>
            <p className="mt-3 text-sm text-neutral-500">
              T-shirts premium en coton. Blanc, Noir et Gris. Fabriqué pour le confort.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-neutral-900">Livraison</h4>
            <p className="mt-3 text-sm text-neutral-500">
              Livraison à domicile dans les 58 wilayas d&apos;Algérie via Ecom-dz. Paiement à la
              livraison.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-neutral-900">Qualité</h4>
            <p className="mt-3 text-sm text-neutral-500">
              Tissu de haute qualité sélectionné pour sa durabilité et son confort au quotidien.
            </p>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-neutral-400">
          © {new Date().getFullYear()} SB Store — Tous droits réservés. Made in Algeria 🇩🇿
        </p>
      </div>
    </footer>
  );
}
