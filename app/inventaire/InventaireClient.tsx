"use client";

import { useMemo, useState } from "react";
import { Category, Product, useStock } from "@/components/StockProvider";

const categories: Category[] = ["Boisson", "Nourriture", "Charbon"];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(value);

export default function InventaireClient() {
  const { products, addProduct, updateProduct, deleteProduct } = useStock();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [editing, setEditing] = useState<Product | null>(null);

  const [formState, setFormState] = useState<{
    name: string;
    category: Category;
    stock: number;
    alertThreshold: number;
    purchasePrice: number;
    salePrice: number;
  }>({
    name: "",
    category: "Boisson",
    stock: 0,
    alertThreshold: 0,
    purchasePrice: 0,
    salePrice: 0,
  });

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const term = search.trim().toLowerCase();
        if (term && !product.name.toLowerCase().includes(term)) return false;
        if (filterCategory && product.category !== filterCategory) return false;
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, search, filterCategory]);

  const resetForm = () => {
    setEditing(null);
    setFormState({
      name: "",
      category: "Boisson",
      stock: 0,
      alertThreshold: 0,
      purchasePrice: 0,
      salePrice: 0,
    });
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      name: formState.name.trim(),
      category: formState.category,
      stock: Math.max(0, formState.stock),
      alertThreshold: Math.max(0, formState.alertThreshold),
      purchasePrice: Math.max(0, formState.purchasePrice),
      salePrice: Math.max(0, formState.salePrice),
    };

    if (!payload.name) return;

    if (editing) {
      updateProduct(editing.id, payload);
    } else {
      addProduct(payload);
    }

    resetForm();
  };

  const onEdit = (product: Product) => {
    setEditing(product);
    setFormState({
      name: product.name,
      category: product.category,
      stock: product.stock,
      alertThreshold: product.alertThreshold,
      purchasePrice: product.purchasePrice,
      salePrice: product.salePrice,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Inventaire</h1>
        <p className="mt-1 text-sm text-slate-600">Gérez vos produits et seuils d'alerte.</p>
      </header>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Ajouter / modifier un produit</h2>
        <p className="mt-1 text-sm text-slate-600">Les modifications sont enregistrées localement dans le navigateur.</p>

        <form onSubmit={onSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Nom du produit</label>
            <input
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={formState.name}
              onChange={(e) => setFormState((f) => ({ ...f, name: e.target.value }))}
              placeholder="ex : Bière Bock"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Catégorie</label>
            <select
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={formState.category}
              onChange={(e) => setFormState((f) => ({ ...f, category: e.target.value as Category }))}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Stock actuel</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={formState.stock}
              onChange={(e) => setFormState((f) => ({ ...f, stock: Number(e.target.value) }))}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Seuil d'alerte</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={formState.alertThreshold}
              onChange={(e) => setFormState((f) => ({ ...f, alertThreshold: Number(e.target.value) }))}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Prix d'achat (FCFA)</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={formState.purchasePrice}
              onChange={(e) => setFormState((f) => ({ ...f, purchasePrice: Number(e.target.value) }))}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Prix de vente (FCFA)</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={formState.salePrice}
              onChange={(e) => setFormState((f) => ({ ...f, salePrice: Number(e.target.value) }))}
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap items-center gap-3">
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
            <h2 className="text-lg font-semibold text-slate-900">Produits</h2>
            <p className="mt-1 text-sm text-slate-600">Cherchez ou filtrez par catégorie.</p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="search"
              placeholder="Chercher un produit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 sm:w-72"
            />
            <select
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 sm:w-56"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">Toutes catégories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 overflow-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Nom</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Catégorie</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Stock</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Seuil</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Prix achat</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Prix vente</th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-sm text-slate-500">
                    Aucun produit ne correspond aux filtres.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const isAlert = product.stock <= product.alertThreshold;
                  return (
                    <tr key={product.id} className={isAlert ? "bg-red-50" : ""}>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{product.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{product.category}</td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">{product.stock}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{product.alertThreshold}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{formatCurrency(product.purchasePrice)}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{formatCurrency(product.salePrice)}</td>
                      <td className="px-4 py-3 text-center text-sm">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(product.id)}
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
