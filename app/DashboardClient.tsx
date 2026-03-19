"use client";

import { useMemo } from "react";
import { useStock } from "@/components/StockProvider";
import SalesChart from "@/components/SalesChart";
import StatCard from "@/components/StatCard";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function DashboardClient() {
  const { articles, sales, getStockForArticle } = useStock();

  const articlesWithStock = useMemo(
    () =>
      articles.map((article) => ({
        article,
        stock: getStockForArticle(article.id),
      })),
    [articles, getStockForArticle]
  );

  const alertArticles = useMemo(
    () => articlesWithStock.filter(({ stock }) => stock < 3),
    [articlesWithStock]
  );

  const totalStock = useMemo(
    () => articlesWithStock.reduce((sum, entry) => sum + entry.stock, 0),
    [articlesWithStock]
  );

  const todaySalesTotal = useMemo(() => {
    const today = new Date();
    return sales
      .filter((sale) => {
        const d = new Date(sale.date);
        return (
          d.getFullYear() === today.getFullYear() &&
          d.getMonth() === today.getMonth() &&
          d.getDate() === today.getDate()
        );
      })
      .reduce((sum, sale) => {
        const saleTotal = sale.items.reduce((inner, item) => inner + item.unitPrice * item.quantity, 0);
        return sum + saleTotal;
      }, 0);
  }, [sales]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Tableau de bord</h1>
        <p className="mt-1 text-sm text-slate-600">Aperçu rapide des ventes et du stock.</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Alertes"
          value={alertArticles.length}
          helpText={alertArticles.length ? "Articles en dessous du seuil critique" : "Aucune alerte"}
          color={alertArticles.length ? "red" : "green"}
        />
        <StatCard label="Total stock" value={totalStock} helpText="Quantité totale en magasin" color="slate" />
        <StatCard
          label="Ventes du jour"
          value={formatCurrency(todaySalesTotal)}
          helpText="Recette enregistrée aujourd'hui"
          color="amber"
        />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SalesChart sales={sales} />

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <h2 className="text-base font-semibold text-slate-900">Alertes de stock</h2>
            <span className="text-sm text-slate-500">{alertArticles.length} articles</span>
          </div>
          {alertArticles.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">Tout est bon pour l'instant.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {alertArticles.map(({ article, stock }) => (
                <li
                  key={article.id}
                  className="flex flex-col gap-1 rounded-lg border border-red-100 bg-red-50 p-3"
                >
                  <span className="font-medium text-red-800">{article.name}</span>
                  <span className="text-sm text-red-700">
                    {stock} restant{stock > 1 ? "s" : ""} (seuil 3)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
