import type { Metadata } from "next";
import { LogOut, ShieldCheck } from "lucide-react";
import { getOrganization } from "@/lib/data/supabase/repository";
import { signOutAction } from "@/server/actions/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compte",
};

export default async function AccountSettingsPage() {
  const org = await getOrganization();

  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-sm font-semibold text-foreground">
          Profil utilisateur (Supabase Auth)
        </h2>
        <div className="mt-4 space-y-2 text-xs">
          <p>
            <span className="text-muted">Nom : </span>
            <strong className="text-foreground">{org.ownerName}</strong>
          </p>
          <p>
            <span className="text-muted">E-mail : </span>
            <strong className="text-foreground">{org.ownerEmail}</strong>
          </p>
          <p>
            <span className="text-muted">Entreprise active : </span>
            <strong className="text-foreground">{org.name}</strong>
          </p>
        </div>

        <form action={signOutAction} className="mt-5">
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-subtle px-4 py-2 text-xs font-semibold text-danger transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Se déconnecter</span>
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6 text-xs text-muted">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Base de données &amp; sécurité actives
        </p>
        <p className="mt-1.5">
          Votre compte et vos données (factures, clients, produits, paiements et
          logos) sont stockés en temps réel sur Supabase PostgreSQL avec
          isolation stricte par entreprise (Row Level Security).
        </p>
      </div>
    </div>
  );
}
