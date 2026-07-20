"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Product, Order } from "@/db/schema";

const CATEGORY_LABELS: Record<string, string> = {
  white: "Blanc",
  black: "Noir",
  grey: "Gris",
};

const STATUS_OPTIONS = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};
const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

type ProductForm = {
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  sizes: string;
  active: boolean;
};

const EMPTY_FORM: ProductForm = {
  name: "",
  description: "",
  category: "white",
  price: 1600,
  image: "",
  sizes: "S,M,L,XL,XXL",
  active: true,
};

export default function AdminDashboard({ email }: { email: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "products">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const [oRes, pRes] = await Promise.all([
      fetch("/api/orders"),
      fetch("/api/products?all=1"),
    ]);
    if (oRes.ok) setOrders((await oRes.json()).orders);
    if (pRes.ok) setProducts((await pRes.json()).products);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function updateOrderStatus(id: number, status: string) {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    }
  }

  async function deleteOrder(id: number) {
    if (!confirm("Supprimer cette commande ?")) return;
    const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
    if (res.ok) setOrders((prev) => prev.filter((o) => o.id !== id));
  }

  function openNew() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category,
      price: p.price,
      image: p.image,
      sizes: p.sizes.join(","),
      active: p.active,
    });
    setFormError("");
    setShowForm(true);
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      image: form.image,
      sizes: form.sizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      active: form.active,
    };
    const res = await fetch(
      editing ? `/api/products/${editing.id}` : "/api/products",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setFormError(data.error || "Erreur");
      return;
    }
    setShowForm(false);
    loadData();
  }

  async function deleteProduct(id: number) {
    if (!confirm("Supprimer ce produit ?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  const inputClass =
    "w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10";

  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-neutral-100">
      {/* Top bar */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-xs font-black text-white">
              SB
            </span>
            <span className="font-bold">Admin Dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-neutral-500 sm:inline">{email}</span>
            <button
              onClick={logout}
              className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold hover:border-neutral-900"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Commandes", value: orders.length },
            {
              label: "En attente",
              value: orders.filter((o) => o.status === "pending").length,
            },
            {
              label: "Livrées",
              value: orders.filter((o) => o.status === "delivered").length,
            },
            {
              label: "Revenu (DA)",
              value: revenue.toLocaleString("fr-DZ"),
            },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-neutral-200 bg-white p-4">
              <div className="text-xs text-neutral-500">{s.label}</div>
              <div className="mt-1 text-2xl font-bold">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-2">
          <button
            onClick={() => setTab("orders")}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === "orders" ? "bg-neutral-900 text-white" : "bg-white text-neutral-700"
            }`}
          >
            Commandes ({orders.length})
          </button>
          <button
            onClick={() => setTab("products")}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === "products" ? "bg-neutral-900 text-white" : "bg-white text-neutral-700"
            }`}
          >
            Produits ({products.length})
          </button>
        </div>

        {loading ? (
          <div className="mt-10 text-center text-neutral-500">Chargement...</div>
        ) : tab === "orders" ? (
          <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 bg-white">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Réf</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">Adresse</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-neutral-400">
                      Aucune commande.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="align-top">
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs">{o.reference}</div>
                        <div className="text-xs text-neutral-400">
                          {new Date(o.createdAt).toLocaleDateString("fr-DZ")}
                        </div>
                        {o.deliveryTracking && (
                          <div className="mt-1 text-xs text-green-600">
                            📦 {o.deliveryTracking}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{o.fullName}</div>
                        <div className="text-xs text-neutral-500">{o.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div>{o.productName}</div>
                        <div className="text-xs text-neutral-500">
                          {o.size} × {o.quantity}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-600">
                        <div>
                          {o.wilayaCode.toString().padStart(2, "0")} - {o.wilayaName}
                        </div>
                        <div>{o.municipality}</div>
                        <div className="max-w-[200px] text-neutral-400">{o.address}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {o.total.toLocaleString("fr-DZ")} DA
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                            STATUS_COLORS[o.status] ?? ""
                          }`}
                        >
                          {STATUS_LABELS[o.status] ?? o.status}
                        </span>
                        <select
                          value={o.status}
                          onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                          className="mt-2 block w-full rounded border border-neutral-300 px-2 py-1 text-xs"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteOrder(o.id)}
                          className="text-xs text-red-500 hover:underline"
                        >
                          Suppr.
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4">
            <div className="mb-4 flex justify-end">
              <button
                onClick={openNew}
                className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700"
              >
                + Ajouter un produit
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white"
                >
                  <div className="aspect-square bg-neutral-100">
                    {p.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-neutral-500">
                        {CATEGORY_LABELS[p.category]}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          p.active
                            ? "bg-green-100 text-green-700"
                            : "bg-neutral-200 text-neutral-500"
                        }`}
                      >
                        {p.active ? "Actif" : "Masqué"}
                      </span>
                    </div>
                    <h3 className="mt-1 font-semibold">{p.name}</h3>
                    <div className="mt-1 font-bold">{p.price.toLocaleString("fr-DZ")} DA</div>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="flex-1 rounded-lg border border-neutral-300 py-1.5 text-xs font-semibold hover:border-neutral-900"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Suppr.
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Product form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <h3 className="text-lg font-bold">
              {editing ? "Modifier le produit" : "Nouveau produit"}
            </h3>
            <form onSubmit={saveProduct} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Nom</label>
                <input
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea
                  className={inputClass}
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Catégorie</label>
                  <select
                    className={inputClass}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="white">Blanc</option>
                    <option value="black">Noir</option>
                    <option value="grey">Gris</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Prix (DA)</label>
                  <input
                    type="number"
                    className={inputClass}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  URL de l&apos;image
                </label>
                <input
                  className={inputClass}
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="/images/tshirt-black.jpg"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Tailles (séparées par virgules)
                </label>
                <input
                  className={inputClass}
                  value={form.sizes}
                  onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                  placeholder="S,M,L,XL,XXL"
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Produit actif (visible sur la boutique)
              </label>
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-full border border-neutral-300 py-2.5 text-sm font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-neutral-900 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
