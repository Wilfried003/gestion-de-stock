import DashboardClient from "./DashboardClient";

export const metadata = {
  title: "Tableau de bord | Gestion de Stock",
  description: "Tableau de bord de gestion de stock et des ventes.",
};

export default function Page() {
  return <DashboardClient />;
}
