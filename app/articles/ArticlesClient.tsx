"use client";

import { useMemo, useState } from "react";
import { Article, useStock } from "@/components/StockProvider";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(value);

export default function ArticlesClient() {
  const { articles, getStockForArticle, addArticle, updateArticle, deleteArticle } = useStock();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Article | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    name: "",
    purchasePrice: 0,
    salePrice: 0,
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return articles
      .filter((article) => (term ? article.name.toLowerCase().includes(term) : true))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [articles, search]);

  const resetForm = () => {
    setEditing(null);
    setFormState({ name: "", purchasePrice: 0, salePrice: 0 });
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const name = formState.name.trim();
    const purchasePrice = Math.max(0, formState.purchasePrice);
    const salePrice = Math.max(0, formState.salePrice);

    if (!name) {
      setError("Le nom de l'article est requis.");
      return;
    }

    if (purchasePrice <= 0) {
      setError("Le prix d'achat doit être supérieur à 0.");
      return;
    }

    if (salePrice <= 0) {
      setError("Le prix de vente doit être supérieur à 0.");
      return;
    }

    const payload = { name, purchasePrice, salePrice };

    const ok = editing
      ? updateArticle(editing.id, { name, purchasePrice, salePrice })
      : addArticle(payload);

    if (!ok) {
      setError("Un article avec ce nom existe déjà.");
      return;
    }

    resetForm();
  };

  const startEdit = (article: Article) => {
    setEditing(article);
    setFormState({ name: article.name, purchasePrice: article.purchasePrice, salePrice: article.salePrice });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Articles</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enregistrez les types d'articles achetés/vendus. Le prix de vente peut être défini manuellement.
        </p>
      </header>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Ajouter / modifier un article</h2>
        <p className="mt-1 text-sm text-slate-600">Les articles doivent avoir un nom unique.</p>
        {error ? <div className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Nom de l'article</label>
            <input
              value={formState.name}
              onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
              placeholder="Ex: BOCK 100cl"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Prix d'achat (FCFA)</label>
            <input
              type="number"
              min={0}
              value={formState.purchasePrice}
              onChange={(e) => setFormState((s) => ({ ...s, purchasePrice: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Prix de vente (FCFA)</label>
            <input
              type="number"
              min={0}
              value={formState.salePrice}
              onChange={(e) => setFormState((s) => ({ ...s, salePrice: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
            />
          </div>

          <div className="md:col-span-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
            >
              {editing ? "Enregistrer" : "Ajouter"}
            </button>
            {editing ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Annuler
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Liste des articles</h2>
            <p className="mt-1 text-sm text-slate-600">Recherchez un article et modifiez-le si nécessaire.</p>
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
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Nom</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Stock</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Prix achat</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Prix vente</th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                    Aucun article ne correspond à la recherche.
                  </td>
                </tr>
              ) : (
                filtered.map((article) => {
                  const stock = getStockForArticle(article.id);
                  const isLow = stock < 3;
                  return (
                    <tr key={article.id} className={isLow ? "bg-yellow-50" : ""}>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{article.name}</td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">
                        {stock} {isLow ? "⚠️" : ""}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{formatCurrency(article.purchasePrice)}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{formatCurrency(article.salePrice)}</td>
                      <td className="px-4 py-3 text-center text-sm">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(article)}
                            className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteArticle(article.id)}
                            className="rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 shadow-sm hover:bg-red-100"
                          >
                            Supprimer
                          </button>
                        </div>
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
