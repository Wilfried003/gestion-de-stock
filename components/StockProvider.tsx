"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Article = {
  id: string;
  name: string;
  purchasePrice: number;
  salePrice: number;
};

export type Purchase = {
  id: string;
  articleId: string;
  quantity: number;
  unitPrice: number;
  date: string; // ISO
};

export type Sale = {
  id: string;
  articleId: string;
  quantity: number;
  unitPrice: number;
  date: string; // ISO
};

export type StockContextValue = {
  articles: Article[];
  purchases: Purchase[];
  sales: Sale[];
  addArticle: (article: Omit<Article, "id" | "salePrice"> & { salePrice?: number }) => boolean;
  updateArticle: (id: string, updates: Partial<Omit<Article, "id">>) => boolean;
  deleteArticle: (id: string) => void;
  addPurchase: (articleId: string, quantity: number) => boolean;
  updatePurchase: (id: string, updates: Partial<Omit<Purchase, "id" | "articleId" | "unitPrice">>) => void;
  deletePurchase: (id: string) => void;
  addSale: (articleId: string, quantity: number) => boolean;
  updateSale: (id: string, updates: Partial<Omit<Sale, "id" | "articleId" | "unitPrice">>) => void;
  deleteSale: (id: string) => void;
  getStockForArticle: (articleId: string) => number;
  resetData: () => void;
};

const StockContext = createContext<StockContextValue | undefined>(undefined);

const LOCAL_STORAGE_KEY = "gestion-stock:data";

// Prix d'achat fournis, prix de vente = prix d'achat + 300
const defaultArticles: Article[] = [
  { id: "a1", name: "BOCK 100cl", purchasePrice: 7050, salePrice: 7350 },
  { id: "a2", name: "BOCK 65cl", purchasePrice: 5150, salePrice: 5450 },
  { id: "a3", name: "BOCK 50cl", purchasePrice: 4500, salePrice: 4800 },
  { id: "a4", name: "BOCK 33Cl", purchasePrice: 6300, salePrice: 6600 },
  { id: "a5", name: "GUINNESS 65ml", purchasePrice: 11150, salePrice: 11450 },
  { id: "a6", name: "GUINNESS 28cl", purchasePrice: 14150, salePrice: 14450 },
  { id: "a7", name: "RACINE FORT 50cl", purchasePrice: 5300, salePrice: 5600 },
  { id: "a8", name: "BOOSTER RACINE 20cl", purchasePrice: 7500, salePrice: 7800 },
  { id: "a9", name: "RACINE 33cl", purchasePrice: 6700, salePrice: 7000 },
  { id: "a10", name: "MALTA G5 30cl", purchasePrice: 8500, salePrice: 8800 },
  { id: "a11", name: "SUCRERIE 5OCL", purchasePrice: 3700, salePrice: 4000 },
  { id: "a12", name: "DOPPEL 33cl", purchasePrice: 6800, salePrice: 7100 },
  { id: "a13", name: "DOPPEL 50cl", purchasePrice: 5300, salePrice: 5600 },
  { id: "a14", name: "SOMBREROS TEQUILA 50cl", purchasePrice: 4700, salePrice: 5000 },
  { id: "a15", name: "BOOSTER TEQUILA 33cl", purchasePrice: 8300, salePrice: 8600 },
  { id: "a16", name: "BOOSTER BANANA", purchasePrice: 7200, salePrice: 7500 },
  { id: "a17", name: "VIN 100cl", purchasePrice: 19150, salePrice: 19450 },
  { id: "a18", name: "VIN 50cl", purchasePrice: 16000, salePrice: 16300 },
  { id: "a19", name: "SUCRERIE 33cl", purchasePrice: 3650, salePrice: 3950 },
  { id: "a20", name: "SUCRERIE 50CL", purchasePrice: 3700, salePrice: 4000 },
  { id: "a21", name: "ORANGINA 50CL", purchasePrice: 5000, salePrice: 5300 },
  { id: "a22", name: "ORANGINA 30cl", purchasePrice: 5790, salePrice: 6090 },
  { id: "a23", name: "BEAUFORT LAGER 50 CL", purchasePrice: 5300, salePrice: 5600 },
  { id: "a24", name: "BEAUFORT 33 CL", purchasePrice: 9500, salePrice: 9800 },
  { id: "a25", name: "CASTEL 50 CL", purchasePrice: 3900, salePrice: 4200 },
  { id: "a26", name: "CASTEL 33cl", purchasePrice: 8400, salePrice: 8700 },
  { id: "a27", name: "DOPPEL LAGER 50CL", purchasePrice: 6100, salePrice: 6400 },
  { id: "a28", name: "CHILL BOCK", purchasePrice: 4050, salePrice: 4350 },
  { id: "a29", name: "DOPPEL ENERGY MALT 33 CL", purchasePrice: 6500, salePrice: 6800 },
  { id: "a30", name: "RACINE 33cl", purchasePrice: 6700, salePrice: 7000 },
  { id: "a31", name: "Despé", purchasePrice: 10600, salePrice: 10900 },
  { id: "a32", name: "Heineken", purchasePrice: 10600, salePrice: 10900 },
  { id: "a33", name: "Ivoir black", purchasePrice: 4500, salePrice: 4800 },
  { id: "a34", name: "Rinho", purchasePrice: 7000, salePrice: 7300 },
];

const defaultPurchases: Purchase[] = [];
const defaultSales: Sale[] = [];

function loadStorage() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveStorage(payload: { articles: Article[]; purchases: Purchase[]; sales: Sale[] }) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
}

export function StockProvider({ children }: { children: React.ReactNode }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    const stored = loadStorage();
    if (
      stored &&
      Array.isArray(stored.articles) &&
      Array.isArray(stored.purchases) &&
      Array.isArray(stored.sales)
    ) {
      setArticles(stored.articles);
      setPurchases(stored.purchases);
      setSales(stored.sales);
      return;
    }

    setArticles(defaultArticles);
    setPurchases(defaultPurchases);
    setSales(defaultSales);
  }, []);

  useEffect(() => {
    saveStorage({ articles, purchases, sales });
  }, [articles, purchases, sales]);

  const isNameTaken = (name: string, excludeId?: string) => {
    const normalized = name.trim().toLowerCase();
    return articles.some(
      (article) =>
        article.name.trim().toLowerCase() === normalized &&
        (excludeId ? article.id !== excludeId : true)
    );
  };

  const getStockForArticle = (articleId: string) => {
    const bought = purchases
      .filter((p) => p.articleId === articleId)
      .reduce((sum, p) => sum + p.quantity, 0);
    const sold = sales
      .filter((s) => s.articleId === articleId)
      .reduce((sum, s) => sum + s.quantity, 0);
    return bought - sold;
  };

  const addArticle = (article: Omit<Article, "id" | "salePrice"> & { salePrice?: number }) => {
    if (!article.name.trim()) return false;
    if (isNameTaken(article.name)) return false;

    const salePrice = article.salePrice ?? article.purchasePrice + 300;
    setArticles((prev) => [...prev, { id: crypto.randomUUID(), name: article.name.trim(), purchasePrice: article.purchasePrice, salePrice }]);
    return true;
  };

  const updateArticle = (id: string, updates: Partial<Omit<Article, "id">>) => {
    if (updates.name && isNameTaken(updates.name, id)) return false;

    setArticles((prev) =>
      prev.map((article) =>
        article.id === id
          ? {
              ...article,
              ...updates,
              name: updates.name ? updates.name.trim() : article.name,
              salePrice: updates.salePrice ?? article.salePrice,
            }
          : article
      )
    );
    return true;
  };

  const deleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((article) => article.id !== id));
    setPurchases((prev) => prev.filter((purchase) => purchase.articleId !== id));
    setSales((prev) => prev.filter((sale) => sale.articleId !== id));
  };

  const addPurchase = (articleId: string, quantity: number) => {
    if (quantity <= 0) return false;
    const article = articles.find((a) => a.id === articleId);
    if (!article) return false;

    const newPurchase: Purchase = {
      id: crypto.randomUUID(),
      articleId,
      quantity,
      unitPrice: article.purchasePrice,
      date: new Date().toISOString(),
    };

    setPurchases((prev) => [newPurchase, ...prev]);
    return true;
  };

  const updatePurchase = (id: string, updates: Partial<Omit<Purchase, "id" | "articleId" | "unitPrice">>) => {
    setPurchases((prev) =>
      prev.map((purchase) =>
        purchase.id === id ? { ...purchase, ...updates } : purchase
      )
    );
  };

  const deletePurchase = (id: string) => {
    setPurchases((prev) => prev.filter((purchase) => purchase.id !== id));
  };

  const addSale = (articleId: string, quantity: number) => {
    if (quantity <= 0) return false;
    const article = articles.find((a) => a.id === articleId);
    if (!article) return false;

    const available = getStockForArticle(articleId);
    if (quantity > available) return false;

    const newSale: Sale = {
      id: crypto.randomUUID(),
      articleId,
      quantity,
      unitPrice: article.salePrice,
      date: new Date().toISOString(),
    };

    setSales((prev) => [newSale, ...prev]);
    return true;
  };

  const updateSale = (id: string, updates: Partial<Omit<Sale, "id" | "articleId" | "unitPrice">>) => {
    setSales((prev) =>
      prev.map((sale) => (sale.id === id ? { ...sale, ...updates } : sale))
    );
  };

  const deleteSale = (id: string) => {
    setSales((prev) => prev.filter((sale) => sale.id !== id));
  };

  const resetData = () => {
    setArticles(defaultArticles);
    setPurchases(defaultPurchases);
    setSales(defaultSales);
  };

  const value = useMemo(
    () => ({
      articles,
      purchases,
      sales,
      addArticle,
      updateArticle,
      deleteArticle,
      addPurchase,
      updatePurchase,
      deletePurchase,
      addSale,
      updateSale,
      deleteSale,
      getStockForArticle,
      resetData,
    }),
    [articles, purchases, sales]
  );

  return <StockContext.Provider value={value}>{children}</StockContext.Provider>;
}

export function useStock() {
  const ctx = useContext(StockContext);
  if (!ctx) {
    throw new Error("useStock must be used within a StockProvider");
  }
  return ctx;
}
