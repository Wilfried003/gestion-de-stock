"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const NAV_ITEMS: NavItem[] = [
  {
    label: "Tableau de bord",
    href: "/",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 13h8V3H3z" />
        <path d="M13 21h8V11h-8z" />
        <path d="M3 21h8v-8H3z" />
        <path d="M13 11h8V3h-8z" />
      </svg>
    ),
  },
  {
    label: "Articles",
    href: "/articles",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16v6H4z" />
        <path d="M4 14h16v6H4z" />
      </svg>
    ),
  },
  {
    label: "Inventaire",
    href: "/inventaire",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18" />
        <path d="M9 21V9" />
      </svg>
    ),
  },
  {
    label: "Ventes",
    href: "/ventes",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6H4" />
        <path d="M20 10H4" />
        <path d="M14 14H4" />
        <path d="M17 18H4" />
        <path d="M21 3v18" />
      </svg>
    ),
  },
  {
    label: "Achat",
    href: "/achat",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2l1.5 4h9L18 2" />
        <path d="M6 6h12l1 14H5L6 6z" />
        <path d="M9 10h6" />
        <path d="M9 14h6" />
      </svg>
    ),
  },
];

export default function Navigation() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const currentPath = useMemo(() => (pathname === "" ? "/" : pathname), [pathname]);

  const linkClass = (href: string) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      currentPath === href
        ? "bg-slate-100 text-slate-900"
        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    }`;

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-72 md:flex-col md:h-screen md:sticky md:top-0 md:border-r md:border-slate-200 md:bg-white md:pt-6">
        <div className="px-6 pb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-500 flex items-center justify-center text-white font-bold">S</div>
            <div>
              <p className="text-sm font-semibold">Gestion de Stock</p>
              <p className="text-xs text-slate-500">Maquis - Suivi des ventes</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href)}>
              {item.icon}
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="px-6 py-4 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            App mobile & desktop pour suivre le stock et les ventes.
          </p>
        </div>
      </aside>

      {/* Mobile header + drawer */}
      <header className="md:hidden sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-amber-500 flex items-center justify-center text-white font-bold">S</div>
            <div>
              <p className="text-sm font-semibold">Gestion de Stock</p>
              <p className="text-xs text-slate-500">Maquis</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Ouvrir le menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
              {isOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {isOpen && (
          <div className="border-t border-slate-200 bg-white">
            <nav className="flex flex-col px-4 py-3 space-y-2">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={linkClass(item.href)}
                  onClick={() => setIsOpen(false)}
                >
                  {item.icon}
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Mobile bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-slate-200 bg-white">
        <div className="flex justify-between px-4 py-2">
          {NAV_ITEMS.map((item) => {
            const active = currentPath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 text-xs ${
                  active ? "text-amber-600" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {item.icon}
                <span>{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
