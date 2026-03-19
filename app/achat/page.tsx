import AchatClient from "./AchatClient";

export const metadata = {
  title: "Achat | Gestion de Stock",
  description: "Enregistrez les livraisons et augmentez automatiquement le stock.",
};

export default function Page() {
  return <AchatClient />;
}
