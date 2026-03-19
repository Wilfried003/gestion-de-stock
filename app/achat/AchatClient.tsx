"use client";

import { useMemo, useState } from "react";
import { useStock } from "@/components/StockProvider";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(value);

export default function AchatClient() {
  const { products, restockProduct } = useStock();
  const [productId, setProductId] = useState<string>(products[0]?.id ?? "");
  const [quantity, setQuantity] = useState<number>(1);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? products[0],
    [productId, products]
  );

  const [history, setHistory] = useState<
    Array<{ id: string; productName: string; quantity: number; date: string }>
  >([]);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!productId || quantity <= 0) return;

    const product = products.find((p) => p.id === productId);
    if (!product) return;

    restockProduct(productId, quantity);
    setHistory((prev) => [
      {
        id: crypto.randomUUID(),
        productName: product.name,
        quantity,
        date: new Date().toISOString(),
      },
      ...prev,
    ]);
    setQuantity(1);
  };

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

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Achat</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enregistrez les livraisons pour réapprovisionner automatiquement le stock.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Nouvelle livraison</h2>
          <p className="mt-1 text-sm text-slate-600">Augmentez le stock d'un produit.</p>

          <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Produit</label>
              <select
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.stock} en stock)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Quantité livrée</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
              >
                Enregistrer la livraison
              </button>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-emerald-50 p-4">
              <p className="text-sm text-slate-700">
                Stock projeté :
                <span className="ml-1 font-semibold text-emerald-700">
                  {selectedProduct ? selectedProduct.stock + quantity : 0} unités
                </span>
              </p>
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Dernières livraisons</h2>
          <p className="mt-1 text-sm text-slate-600">Historique local des ajouts de stock.</p>

          {history.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">Aucune livraison enregistrée pour l'instant.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {history.map((entry) => (
                <li key={entry.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{entry.productName}</div>
                      <div className="text-xs text-slate-600">{formatDateTime(entry.date)}</div>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">+{entry.quantity}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
