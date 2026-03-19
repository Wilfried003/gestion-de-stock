"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function AchatClient() {
  const { articles, purchases, addPurchase, updatePurchase, deletePurchase, getStockForArticle } = useStock();
  const [articleId, setArticleId] = useState<string>(articles[0]?.id ?? "");
  const [quantity, setQuantity] = useState<number>(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingQuantity, setEditingQuantity] = useState<number>(1);

  useEffect(() => {
    if (!articles.length) return;
    if (!articleId || !articles.some((a) => a.id === articleId)) {
      setArticleId(articles[0].id);
    }
  }, [articles, articleId]);

  const selectedArticle = useMemo(() => articles.find((a) => a.id === articleId), [articleId, articles]);
  const currentStock = selectedArticle ? getStockForArticle(selectedArticle.id) : 0;

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!articleId || quantity <= 0) return;

    const success = addPurchase(articleId, quantity);
    if (!success) return;

    setQuantity(1);
  };

  const startEdit = (id: string, quantity: number) => {
    setEditingId(id);
    setEditingQuantity(quantity);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingQuantity(1);
  };

  const saveEdit = () => {
    if (!editingId || editingQuantity <= 0) return;
    updatePurchase(editingId, { quantity: editingQuantity });
    cancelEdit();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Achat</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enregistrez les livraisons pour réapprovisionner le stock automatiquement.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Nouvelle livraison</h2>
          <p className="mt-1 text-sm text-slate-600">Choisissez un article et renseignez la quantité livrée.</p>

          <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Article</label>
              <select
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                value={articleId}
                onChange={(e) => setArticleId(e.target.value)}
              >
                {articles.map((article) => (
                  <option key={article.id} value={article.id}>
                    {article.name} ({getStockForArticle(article.id)} en stock)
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
                disabled={!articleId}
              >
                Enregistrer la livraison
              </button>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-emerald-50 p-4">
              <p className="text-sm text-slate-700">
                Stock projeté :
                <span className="ml-1 font-semibold text-emerald-700">
                  {currentStock + quantity} unités
                </span>
              </p>
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Historique des achats</h2>
          <p className="mt-1 text-sm text-slate-600">Tous les achats sont enregistrés localement dans le navigateur.</p>

          <div className="mt-4 overflow-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Article</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Quantité</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Total</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchases.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                      Aucun achat enregistré.
                    </td>
                  </tr>
                ) : (
                  purchases.map((purchase) => {
                    const art = articles.find((a) => a.id === purchase.articleId);
                    const articleName = art?.name ?? "-";
                    const total = purchase.unitPrice * purchase.quantity;
                    const isEditing = editingId === purchase.id;

                    return (
                      <tr key={purchase.id}>
                        <td className="px-4 py-3 text-sm text-slate-700">{formatDateTime(purchase.date)}</td>
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{articleName}</td>
                        <td className="px-4 py-3 text-right text-sm text-slate-700">
                          {isEditing ? (
                            <input
                              type="number"
                              min={1}
                              value={editingQuantity}
                              onChange={(e) => setEditingQuantity(Number(e.target.value))}
                              className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                            />
                          ) : (
                            purchase.quantity
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">
                          {formatCurrency(total)}
                        </td>
                        <td className="px-4 py-3 text-center text-sm">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={saveEdit}
                                className="rounded-md bg-amber-500 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-600"
                              >
                                Sauvegarder
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                Annuler
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => startEdit(purchase.id, purchase.quantity)}
                                className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                Modifier
                              </button>
                              <button
                                type="button"
                                onClick={() => deletePurchase(purchase.id)}
                                className="rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                              >
                                Supprimer
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
