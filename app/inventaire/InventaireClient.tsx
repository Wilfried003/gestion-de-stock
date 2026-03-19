"use client";

import { useMemo, useState } from "react";
import { useStock } from "@/components/StockProvider";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(value);

export default function InventaireClient() {
  const { articles, getStockForArticle } = useStock();
  const [search, setSearch] = useState("");

  const filteredArticles = useMemo(() => {
    const term = search.trim().toLowerCase();
    return articles
      .filter((article) => (term ? article.name.toLowerCase().includes(term) : true))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [articles, search]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Inventaire</h1>
        <p className="mt-1 text-sm text-slate-600">
          Stocks calculés à partir des achats et des ventes.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Stock par article</h2>
            <p className="mt-1 text-sm text-slate-600">Surveillez le stock et les alertes automatiques.</p>
          </div>

          <input
            type="search"
            placeholder="Chercher un article..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 md:w-72"
          />
        </div>

        <div className="mt-6 overflow-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Article</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Stock</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Valeur achat</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Valeur vente</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredArticles.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-sm text-slate-500">
                    Aucun article ne correspond à la recherche.
                  </td>
                </tr>
              ) : (
                filteredArticles.map((article) => {
                  const stock = getStockForArticle(article.id);
                  const isLow = stock < 3;
                  return (
                    <tr key={article.id} className={isLow ? "bg-yellow-50" : ""}>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{article.name}</td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">
                        {stock} {isLow ? "⚠️" : ""}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{formatCurrency(stock * article.purchasePrice)}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{formatCurrency(stock * article.salePrice)}</td>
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
