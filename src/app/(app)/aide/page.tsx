import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { fiscalConfig } from "@/config/fiscal";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Aide & support",
};

export default function HelpPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Breadcrumbs
          items={[
            { label: "Tableau de bord", href: "/tableau-de-bord" },
            { label: "Aide & support" },
          ]}
        />
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Aide &amp; bonnes pratiques
        </h1>
        <p className="mt-0.5 text-[13.5px] text-muted">
          Tout ce qu&apos;il faut savoir pour facturer sereinement avec{" "}
          {siteConfig.name}.
        </p>
      </div>

      <div className="space-y-4">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold text-foreground">
            1. Raccourcis clavier
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            Appuyez sur <kbd className="rounded border px-1.5 py-0.5">⌘F</kbd>{" "}
            (ou <kbd className="rounded border px-1.5 py-0.5">Ctrl+K</kbd>) à
            tout moment pour rechercher une facture ou créer une nouvelle facture.
          </p>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold text-foreground">
            2. Numérotation &amp; immuabilité
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            Un brouillon n&apos;a pas encore de numéro définitif et reste librement
            modifiable. Dès que vous cliquez sur « Émettre la facture », un numéro
            séquentiel sans trou lui est attribué et le document est verrouillé.
            Pour corriger une facture déjà émise, utilisez « Annuler et
            remplacer ».
          </p>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold text-foreground">
            3. Mention fiscale actuelle
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            Toutes les factures portent actuellement la mention «{" "}
            <strong>{fiscalConfig.uncertifiedNotice}</strong> ». L&apos;architecture
            est préparée pour une future connexion à e-MECeF.
          </p>
        </section>
      </div>
    </div>
  );
}
