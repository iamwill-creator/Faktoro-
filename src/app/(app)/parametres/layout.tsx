"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, CreditCard, UserCog } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { cn } from "@/lib/utils";

const SETTINGS_TABS = [
  {
    href: "/parametres/entreprise",
    label: "Entreprise & Logo",
    icon: Building2,
  },
  {
    href: "/parametres/facturation",
    label: "Facturation & Mobile Money",
    icon: CreditCard,
  },
  {
    href: "/parametres/compte",
    label: "Compte",
    icon: UserCog,
  },
];

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <Breadcrumbs
          items={[
            { label: "Tableau de bord", href: "/tableau-de-bord" },
            { label: "Paramètres" },
          ]}
        />
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Paramètres
        </h1>
        <p className="mt-0.5 text-[13.5px] text-muted">
          Configurez l&apos;identité de votre entreprise, votre logo, la TVA et
          vos moyens de paiement.
        </p>
      </div>

      {/* Barre d'onglets Paramètres animée et responsive (identique à FilterPill) */}
      <nav
        aria-label="Sections des paramètres"
        className="animate-fade-up grid grid-cols-1 gap-2 rounded-2xl border border-border bg-surface p-1.5 shadow-2xs sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center"
      >
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={true}
              onMouseEnter={() => router.prefetch(tab.href)}
              onTouchStart={() => router.prefetch(tab.href)}
              className={cn(
                "group inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:justify-start sm:py-2",
                active
                  ? "scale-[1.02] bg-primary font-semibold text-white shadow-[0_4px_12px_rgba(47,111,237,0.28)]"
                  : "border border-transparent bg-surface-subtle/70 text-muted hover:border-border hover:bg-surface hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  active
                    ? "text-white"
                    : "text-muted-light group-hover:text-primary"
                )}
              />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <div key={pathname} className="animate-fade-up">
        {children}
      </div>
    </div>
  );
}
