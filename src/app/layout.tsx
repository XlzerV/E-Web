import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SB — T-shirts Premium | Livraison partout en Algérie",
  description:
    "SB — Boutique de t-shirts premium en Algérie. Blanc, Noir et Gris. Livraison à domicile dans les 58 wilayas.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-white text-neutral-900 antialiased">{children}</body>
    </html>
  );
}
