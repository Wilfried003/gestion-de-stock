import ArticlesClient from "./ArticlesClient";

export const metadata = {
  title: "Articles | Gestion de Stock",
  description: "Gestion des articles (nom, prix d'achat, prix de vente).",
};

export default function Page() {
  return <ArticlesClient />;
}
