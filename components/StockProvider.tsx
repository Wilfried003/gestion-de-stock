"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Category = "Boisson" | "Nourriture" | "Charbon";

export type Product = {
  id: string;
  name: string;
  category: Category;
  stock: number;
  alertThreshold: number;
  purchasePrice: number;
  salePrice: number;
};

export type Sale = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  total: number;
  date: string; // ISO string
};

export type StockContextValue = {
  products: Product[];
  sales: Sale[];
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, updates: Partial<Omit<Product, "id">>) => void;
  deleteProduct: (id: string) => void;
  recordSale: (productId: string, quantity: number) => void;
  restockProduct: (productId: string, quantity: number) => void;
  resetData: () => void;
};

const StockContext = createContext<StockContextValue | undefined>(undefined);

const LOCAL_STORAGE_KEY = "gestion-stock:data";

const defaultProducts: Product[] = [
  {
    id: "p1",
    name: "Bière Bock",
    category: "Boisson",
    stock: 42,
    alertThreshold: 50,
    purchasePrice: 250,
    salePrice: 350,
  },
  {
    id: "p2",
    name: "Poulet braisé",
    category: "Nourriture",
    stock: 12,
    alertThreshold: 10,
    purchasePrice: 1500,
    salePrice: 2000,
  },
  {
    id: "p3",
    name: "Charbon 10kg",
    category: "Charbon",
    stock: 8,
    alertThreshold: 15,
    purchasePrice: 1200,
    salePrice: 2000,
  },
];

const defaultSales: Sale[] = [
  {
    id: "s1",
    productId: "p1",
    productName: "Bière Bock",
    quantity: 3,
    total: 1050,
    date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "s2",
    productId: "p2",
    productName: "Poulet braisé",
    quantity: 1,
    total: 2000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
];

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

function saveStorage(payload: { products: Product[]; sales: Sale[] }) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
}

export function StockProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    const stored = loadStorage();
    if (stored && Array.isArray(stored.products) && Array.isArray(stored.sales)) {
      setProducts(stored.products);
      setSales(stored.sales);
      return;
    }
    setProducts(defaultProducts);
    setSales(defaultSales);
  }, []);

  useEffect(() => {
    saveStorage({ products, sales });
  }, [products, sales]);

  const addProduct = (product: Omit<Product, "id">) => {
    setProducts((prev) => [...prev, { ...product, id: crypto.randomUUID() }]);
  };

  const updateProduct = (id: string, updates: Partial<Omit<Product, "id">>) => {
    setProducts((prev) =>
      prev.map((product) => (product.id === id ? { ...product, ...updates } : product))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const restockProduct = (productId: string, quantity: number) => {
    if (quantity <= 0) return;
    setProducts((prev) =>
      prev.map((product) =>
        product.id === productId ? { ...product, stock: product.stock + quantity } : product
      )
    );
  };

  const recordSale = (productId: string, quantity: number) => {
    if (quantity <= 0) return;
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const newSale: Sale = {
      id: crypto.randomUUID(),
      productId,
      productName: product.name,
      quantity,
      total: product.salePrice * quantity,
      date: new Date().toISOString(),
    };

    setSales((prev) => [newSale, ...prev]);
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock - quantity) } : p
      )
    );
  };

  const resetData = () => {
    setProducts(defaultProducts);
    setSales(defaultSales);
  };

  const value = useMemo(
    () => ({ products, sales, addProduct, updateProduct, deleteProduct, recordSale, restockProduct, resetData }),
    [products, sales]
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
