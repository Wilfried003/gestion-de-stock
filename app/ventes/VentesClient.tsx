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

export default function VentesClient() {
  const { articles, sales, addSale, updateSale, deleteSale, getStockForArticle } = useStock();
  const [articleId, setArticleId] = useState<string>(articles[0]?.id ?? "");
  const [quantity, setQuantity] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingQuantity, setEditingQuantity] = useState<number>(1);

  useEffect(() => {
    if (!articles.length) return;
    if (!articleId || !articles.some((a) => a.id === articleId)) {
      setArticleId(articles[0].id);
    }
  }, [articles, articleId]);

  const availableArticles = useMemo(
    () =>
      articles.filter((a) => {
        const stock = getStockForArticle(a.id);
        return stock > 0;
      }),
    [articles, getStockForArticle]
  );

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === articleId) ?? articles[0],
    [articleId, articles]
  );

  const availableStock = selectedArticle ? getStockForArticle(selectedArticle.id) : 0;

  const totalRevenue = useMemo(
    () => sales.reduce((sum, sale) => sum + sale.unitPrice * sale.quantity, 0),
    [sales]
  );

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!articleId || quantity <= 0) return;

    const success = addSale(articleId, quantity);
    if (!success) {
      setError("Stock insuffisant pour cette vente.");
      return;
    }

    setError(null);
    setQuantity(1);
  };

  const startEdit = (saleId: string, qty: number) => {
    setEditingId(saleId);
    setEditingQuantity(qty);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingQuantity(1);
    setError(null);
  };

  const saveEdit = (saleId: string, articleId: string, originalQuantity: number) => {
    const available = getStockForArticle(articleId) + originalQuantity;
    if (editingQuantity <= 0 || editingQuantity > available) {
      setError("La quantité doit être positive et ne doit pas dépasser le stock disponible.");
      return;
    }

    updateSale(saleId, { quantity: editingQuantity });
    cancelEdit();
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
          <p className="mt-1 text-sm text-slate-600">Choisissez un article et renseignez une quantité.</p>

          <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Article</label>
              <select
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                value={articleId}
                onChange={(e) => setArticleId(e.target.value)}
              >
                {availableArticles.length === 0 ? (
                  <option value="">Aucun article disponible</option>
                ) : (
                  availableArticles.map((article) => (
                    <option key={article.id} value={article.id}>
                      {article.name} ({getStockForArticle(article.id)} en stock)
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
                max={availableStock}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
                disabled={!articleId || availableArticles.length === 0}
              >
                Enregistrer la vente
              </button>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-amber-50 p-4">
              <p className="text-sm text-slate-700">
                Total estimé :
                <span className="ml-1 font-semibold text-amber-700">
                  {formatCurrency((selectedArticle?.salePrice ?? 0) * quantity)}
                </span>
              </p>
              {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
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
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Article</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Quantité</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Total</th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                    Aucune vente enregistrée.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => {
                  const article = articles.find((a) => a.id === sale.articleId);
                  const name = article?.name ?? "-";
                  const total = sale.unitPrice * sale.quantity;
                  const isEditing = editingId === sale.id;
                  const available = article ? getStockForArticle(article.id) + sale.quantity : 0;

                  return (
                    <tr key={sale.id}>
                      <td className="px-4 py-3 text-sm text-slate-700">{formatDateTime(sale.date)}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{name}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">
                        {isEditing ? (
                          <input
                            type="number"
                            min={1}
                            max={available}
                            value={editingQuantity}
                            onChange={(e) => setEditingQuantity(Number(e.target.value))}
                            className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                          />
                        ) : (
                          sale.quantity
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
                              onClick={() => saveEdit(sale.id, sale.articleId, sale.quantity)}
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
                              onClick={() => startEdit(sale.id, sale.quantity)}
                              className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Modifier
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSale(sale.id)}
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
      </section>
    </div>
  );
}
