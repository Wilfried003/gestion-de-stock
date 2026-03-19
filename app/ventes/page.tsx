import VentesClient from "./VentesClient";

export const metadata = {
  title: "Ventes | Gestion de Stock",
  description: "Enregistrer les ventes et visualiser l'historique.",
};

export default function Page() {
  return <VentesClient />;
}
