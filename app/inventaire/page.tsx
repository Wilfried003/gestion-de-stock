import InventaireClient from "./InventaireClient";

export const metadata = {
  title: "Inventaire | Gestion de Stock",
  description: "Gérez votre stock avec recherche, filtres et seuils d'alerte.",
};

export default function Page() {
  return <InventaireClient />;
}
