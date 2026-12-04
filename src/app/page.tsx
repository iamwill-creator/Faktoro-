import type { Metadata } from "next";
import { LandingPage } from "@/components/landing";

export const metadata: Metadata = {
  title: "Faktoro — Facturation simple et pro en FCFA pour entrepreneurs",
  description:
    "Créez, envoyez et suivez vos factures et paiements en FCFA en toute sérénité. Conçu spécifiquement pour les réalités des entrepreneurs africains.",
};

export default function HomePage() {
  return <LandingPage />;
}
