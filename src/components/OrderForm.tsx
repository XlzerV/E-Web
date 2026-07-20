"use client";

import { useState, useEffect } from "react";
import { WILAYAS } from "@/lib/wilayas";
import type { Product } from "@/db/schema";

type CommuneOption = { name: string; ar: string };

export default function OrderForm({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes[0] ?? "M");
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState<number | "">("");
  const [municipality, setMunicipality] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ reference: string } | null>(null);

  const [communes, setCommunes] = useState<CommuneOption[]>([]);
  const [loadingCommunes, setLoadingCommunes] = useState(false);

  // Load communes whenever the wilaya changes.
  useEffect(() => {
    if (wilayaCode === "") {
      setCommunes([]);
      setMunicipality("");
      return;
    }
    let cancelled = false;
    setLoadingCommunes(true);
    setMunicipality("");
    fetch(`/api/communes?wilaya=${wilayaCode}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setCommunes(Array.isArray(data.communes) ? data.communes : []);
      })
      .catch(() => {
        if (!cancelled) setCommunes([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCommunes(false);
      });
    return () => {
      cancelled = true;
    };
  }, [wilayaCode]);

  const total = product.price * quantity;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          size,
          quantity,
          fullName,
          phone,
          wilayaCode,
          municipality,
          address,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
      } else {
        setSuccess({ reference: data.order.reference });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setError("Erreur réseau. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
        <div className="text-4xl">✅</div>
        <h3 className="mt-3 text-xl font-bold text-green-800">Commande confirmée !</h3>
        <p className="mt-2 text-sm text-green-700">
          Merci {fullName}. Votre commande a bien été enregistrée. Nous vous appellerons au{" "}
          <span className="font-semibold">{phone}</span> pour confirmer.
        </p>
        <p className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-sm font-mono font-semibold text-green-800">
          Réf: {success.reference}
        </p>
        <div className="mt-5">
          <a
            href="/"
            className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Retour à la boutique
          </a>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h3 className="text-lg font-bold">Finaliser votre commande</h3>
        <p className="text-sm text-neutral-500">Paiement à la livraison.</p>
      </div>

      {/* Size */}
      <div>
        <label className="mb-2 block text-sm font-medium text-neutral-700">Taille</label>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setSize(s)}
              className={`h-10 min-w-11 rounded-lg border px-3 text-sm font-semibold transition ${
                size === s
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-300 text-neutral-700 hover:border-neutral-900"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity */}
      <div>
        <label className="mb-2 block text-sm font-medium text-neutral-700">Quantité</label>
        <div className="inline-flex items-center rounded-lg border border-neutral-300">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-4 py-2 text-lg font-bold text-neutral-600 hover:text-neutral-900"
          >
            −
          </button>
          <span className="min-w-10 text-center text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            className="px-4 py-2 text-lg font-bold text-neutral-600 hover:text-neutral-900"
          >
            +
          </button>
        </div>
      </div>

      <div className="border-t border-neutral-200 pt-5">
        <label className="mb-2 block text-sm font-medium text-neutral-700">Nom complet *</label>
        <input
          className={inputClass}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ex: Ahmed Benali"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-neutral-700">
          Numéro de téléphone *
        </label>
        <input
          className={inputClass}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Ex: 0550123456"
          inputMode="tel"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-700">Wilaya *</label>
          <select
            className={inputClass}
            value={wilayaCode}
            onChange={(e) => setWilayaCode(e.target.value ? Number(e.target.value) : "")}
            required
          >
            <option value="">Choisir une wilaya</option>
            {WILAYAS.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code.toString().padStart(2, "0")} - {w.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-700">
            Commune (municipalité) *
          </label>
          <select
            className={inputClass}
            value={municipality}
            onChange={(e) => setMunicipality(e.target.value)}
            required
            disabled={wilayaCode === "" || loadingCommunes}
          >
            <option value="">
              {wilayaCode === ""
                ? "Choisir d'abord une wilaya"
                : loadingCommunes
                  ? "Chargement..."
                  : "Choisir une commune"}
            </option>
            {communes.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} — {c.ar}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-neutral-700">
          Adresse exacte *
        </label>
        <textarea
          className={inputClass}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Rue, numéro, point de repère..."
          rows={2}
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-neutral-700">
          Remarque (optionnel)
        </label>
        <input
          className={inputClass}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Note pour le livreur..."
        />
      </div>

      {/* Summary */}
      <div className="rounded-xl bg-neutral-50 p-4 text-sm">
        <div className="flex justify-between text-neutral-600">
          <span>
            {product.name} × {quantity}
          </span>
          <span>{(product.price * quantity).toLocaleString("fr-DZ")} DA</span>
        </div>
        <div className="mt-1 flex justify-between text-neutral-600">
          <span>Livraison</span>
          <span>À payer à la réception</span>
        </div>
        <div className="mt-3 flex justify-between border-t border-neutral-200 pt-3 text-base font-bold text-neutral-900">
          <span>Total produit</span>
          <span>{total.toLocaleString("fr-DZ")} DA</span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-neutral-900 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-60"
      >
        {submitting ? "Envoi en cours..." : `Confirmer la commande — ${total.toLocaleString("fr-DZ")} DA`}
      </button>
    </form>
  );
}
