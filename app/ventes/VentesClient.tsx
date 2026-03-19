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

type LineItem = { id: string; articleId: string; quantity: number };

export default function VentesClient() {
  const { articles, sales, addSale, deleteSale, getStockForArticle } = useStock();

  const [name, setName] = useState("");
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: crypto.randomUUID(), articleId: articles[0]?.id ?? "", quantity: 1 },
  ]);
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!articles.length) return;
    setLineItems((items) =>
      items.map((item) => ({
        ...item,
        articleId: articles.some((a) => a.id === item.articleId) ? item.articleId : articles[0].id,
      }))
    );
  }, [articles]);

  const totalRevenue = useMemo(() => {
    return sales.reduce((sum, sale) => {
      const saleTotal = sale.items.reduce((inner, item) => inner + item.unitPrice * item.quantity, 0);
      return sum + saleTotal;
    }, 0);
  }, [sales]);

  const totalEstimate = useMemo(() => {
    return lineItems.reduce((sum, line) => {
      const article = articles.find((a) => a.id === line.articleId);
      return sum + (article ? article.salePrice * line.quantity : 0);
    }, 0);
  }, [lineItems, articles]);

  const usedArticleIds = useMemo(() => new Set(lineItems.map((item) => item.articleId)), [lineItems]);

  const updateLine = (id: string, data: Partial<LineItem>) => {
    setLineItems((prev) => prev.map((line) => (line.id === id ? { ...line, ...data } : line)));
  };

  const removeLine = (id: string) => {
    setLineItems((prev) => prev.filter((line) => line.id !== id));
  };

  const addLine = () => {
    const available = articles.find((a) => !usedArticleIds.has(a.id));
    if (!available) {
      setError("Tous les articles sont déjà ajoutés.");
      return;
    }

    setLineItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), articleId: available.id, quantity: 1 },
    ]);
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Veuillez donner un nom à la vente.");
      return;
    }

    if (new Set(lineItems.map((line) => line.articleId)).size !== lineItems.length) {
      setError("Un article est sélectionné plusieurs fois. Veuillez vérifier les lignes.");
      return;
    }

    const items = lineItems
      .map((line) => {
        const article = articles.find((a) => a.id === line.articleId);
        return article
          ? {
              articleId: line.articleId,
              quantity: Math.max(0, line.quantity),
              unitPrice: article.salePrice,
            }
          : null;
      })
      .filter((item): item is { articleId: string; quantity: number; unitPrice: number } => Boolean(item))
      .filter((item) => item.quantity > 0);

    if (items.length === 0) {
      setError("Ajoutez au moins un article avec une quantité supérieure à 0.");
      return;
    }

    const requiredByArticle = items.reduce<Record<string, number>>((acc, item) => {
      acc[item.articleId] = (acc[item.articleId] ?? 0) + item.quantity;
      return acc;
    }, {});

    for (const [articleId, qty] of Object.entries(requiredByArticle)) {
      if (qty > getStockForArticle(articleId)) {
        setError("Stock insuffisant pour au moins un des articles.");
        return;
      }
    }

    const success = addSale(name, items);
    if (!success) {
      setError("Impossible d'enregistrer la vente. Vérifiez les données.");
      return;
    }

    setName("");
    setLineItems([{ id: crypto.randomUUID(), articleId: articles[0]?.id ?? "", quantity: 1 }]);
  };

  const toggleDetails = (id: string) => {
    setExpandedSaleId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Ventes</h1>
        <p className="mt-1 text-sm text-slate-600">Enregistrez les ventes et suivez le chiffre d'affaires.</p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Nouvelle vente</h2>
          <p className="mt-1 text-sm text-slate-600">Renseignez un nom et ajoutez des articles avec leurs quantités.</p>

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Nom de la vente</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                  placeholder="Ex : Vente événement"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Revenu estimé</label>
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700">
                  {formatCurrency(totalEstimate)}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {lineItems.map((line) => {
                const article = articles.find((a) => a.id === line.articleId);
                const availableStock = article ? getStockForArticle(article.id) : 0;
                return (
                  <div key={line.id} className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">Article</label>
                      <select
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                        value={line.articleId}
                        onChange={(e) => updateLine(line.id, { articleId: e.target.value })}
                      >
                        {articles.map((option) => (
                          <option
                            key={option.id}
                            value={option.id}
                            disabled={usedArticleIds.has(option.id) && option.id !== line.articleId}
                          >
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">Quantité</label>
                      <input
                        type="number"
                        min={1}
                        max={availableStock}
                        value={line.quantity}
                        onChange={(e) => updateLine(line.id, { quantity: Number(e.target.value) })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                      />
                      <p className="text-xs text-slate-500">Stock dispon.: {availableStock}</p>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div className="text-sm text-slate-600">
                        {article ? formatCurrency(article.salePrice * line.quantity) : "-"}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLine(line.id)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={addLine}
                disabled={usedArticleIds.size >= articles.length}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Ajouter un article
              </button>
            </div>

            {error ? <p className="text-sm text-red-700">{error}</p> : null}

            <button
              type="submit"
              className="w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
              disabled={!articles.length}
            >
              Enregistrer la vente
            </button>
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

        {sales.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">Aucune vente enregistrée.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {sales.map((sale) => {
              const total = sale.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

              return (
                <div
                  key={sale.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{sale.name}</div>
                      <div className="text-xs text-slate-600">{formatDateTime(sale.date)}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-sm font-semibold text-slate-900">{formatCurrency(total)}</div>
                      <button
                        type="button"
                        onClick={() => toggleDetails(sale.id)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {expandedSaleId === sale.id ? "Masquer" : "Détails"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSale(sale.id)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>

                  {expandedSaleId === sale.id ? (
                    <div className="mt-3 rounded-lg bg-white p-3">
                      <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
                        <div className="font-semibold text-slate-900">Article</div>
                        <div className="font-semibold text-slate-900">Quantité</div>
                        <div className="font-semibold text-slate-900">Revenu</div>
                      </div>
                      <div className="mt-2 space-y-2">
                        {sale.items.map((item) => {
                          const article = articles.find((a) => a.id === item.articleId);
                          return (
                            <div
                              key={item.articleId}
                              className="grid gap-3 text-sm text-slate-700 sm:grid-cols-3"
                            >
                              <div>{article?.name ?? "Article supprimé"}</div>
                              <div>{item.quantity}</div>
                              <div>{formatCurrency(item.quantity * item.unitPrice)}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
