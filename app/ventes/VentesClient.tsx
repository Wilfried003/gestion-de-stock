"use client";

import { useMemo, useState } from "react";
import { useStock } from "@/components/StockProvider";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(value);

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export default function VentesClient() {
  const { products, sales, recordSale } = useStock();
  const [productId, setProductId] = useState<string>(products[0]?.id ?? "");
  const [quantity, setQuantity] = useState<number>(1);

  const availableProducts = useMemo(() => products.filter((p) => p.stock > 0), [products]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? products[0],
    [productId, products]
  );

  const totalRevenue = useMemo(() => sales.reduce((sum, sale) => sum + sale.total, 0), [sales]);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!productId || quantity <= 0) return;
    recordSale(productId, quantity);
    setQuantity(1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Ventes</h1>
        <p className="mt-1 text-sm text-slate-600">Enregistrez les ventes et suivez le chiffre d'affaires.</p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Saisie rapide</h2>
          <p className="mt-1 text-sm text-slate-600">Choisissez un produit et renseignez une quantité.</p>

          <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Produit</label>
              <select
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                {availableProducts.length === 0 ? (
                  <option value="">Aucun produit disponible</option>
                ) : (
                  availableProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.stock} en stock)
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Quantité</label>
              <input
                type="number"
                min={1}
                max={selectedProduct?.stock ?? 1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
                disabled={!productId || availableProducts.length === 0}
              >
                Enregistrer la vente
              </button>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-amber-50 p-4">
              <p className="text-sm text-slate-700">
                Total de la vente estimé :
                <span className="ml-1 font-semibold text-amber-700">
                  {formatCurrency((selectedProduct?.salePrice ?? 0) * quantity)}
                </span>
              </p>
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Total</h2>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{formatCurrency(totalRevenue)}</p>
          <p className="mt-1 text-sm text-slate-600">Chiffre d'affaires total enregistré.</p>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Historique des ventes</h2>
        <p className="mt-1 text-sm text-slate-600">Dernières entrées (triées par date récente).</p>

        <div className="mt-5 overflow-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Produit</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Quantité</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-sm text-slate-500">
                    Aucune vente enregistrée.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.id}>
                    <td className="px-4 py-3 text-sm text-slate-700">{formatDateTime(sale.date)}</td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{sale.productName}</td>
                    <td className="px-4 py-3 text-right text-sm text-slate-700">{sale.quantity}</td>
                    <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">{formatCurrency(sale.total)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
