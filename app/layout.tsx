import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import { StockProvider } from "@/components/StockProvider";

export const metadata: Metadata = {
  title: "Gestion de Stock - Maquis",
  description:
    "Application de gestion de stock et de ventes pour un maquis, optimisée mobile et desktop.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <StockProvider>
          <div className="md:flex">
            <Navigation />
            <div className="flex-1 md:min-h-screen md:overflow-hidden">
              <main className="min-h-screen pb-24 md:pb-0 md:pl-0">
                {children}
              </main>
            </div>
          </div>
        </StockProvider>
      </body>
    </html>
  );
}
