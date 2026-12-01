"use client";

import { useState } from "react";
import {
  BadgePercent,
  CheckCircle2,
  Coins,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { FilterPill } from "@/components/shared/filter-pill";
import { Reveal } from "@/components/shared/reveal";
import { formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";

export interface ClientReportRow {
  clientId: string;
  name: string;
  billed: number;
  paid: number;
  count: number;
}

interface ReportsViewProps {
  totalHT: number;
  totalVAT: number;
  totalTTC: number;
  totalPaid: number;
  topClients: ClientReportRow[];
}

export function ReportsView({
  totalHT,
  totalVAT,
  totalTTC,
  totalPaid,
  topClients,
}: ReportsViewProps) {
  const [sortBy, setSortBy] = useState<"billed" | "paid">("billed");

  const collectionRate =
    totalTTC > 0 ? Math.round((totalPaid / totalTTC) * 100) : 0;

  const sortedClients = [...topClients].sort((a, b) =>
    sortBy === "paid" ? b.paid - a.paid : b.billed - a.billed
  );

  const maxBilled = Math.max(...topClients.map((c) => c.billed), 1);

  const cards = [
    {
      label: "Chiffre d'affaires HT",
      value: formatFCFA(totalHT),
      helper: "Hors taxes sur factures émises",
      icon: TrendingUp,
      iconTone:
        "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
      valueClass: "text-foreground",
      accent: "from-blue-600 to-sky-400",
    },
    {
      label: "TVA facturée (à déclarer)",
      value: formatFCFA(totalVAT),
      helper: "Total TVA collectée / facturée",
      icon: BadgePercent,
      iconTone:
        "bg-primary-soft text-primary dark:bg-primary/15 dark:text-blue-400",
      valueClass: "text-primary",
      accent: "from-primary to-indigo-400",
    },
    {
      label: "Total TTC émis",
      value: formatFCFA(totalTTC),
      helper: "HT + TVA (hors brouillons/annulées)",
      icon: Receipt,
      iconTone:
        "bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400",
      valueClass: "text-foreground",
      accent: "from-violet-600 to-purple-400",
    },
    {
      label: "Encaissé réel",
      value: formatFCFA(totalPaid),
      helper: `${collectionRate} % du TTC déjà encaissé`,
      icon: CheckCircle2,
      iconTone:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
      valueClass: "text-emerald-600 dark:text-emerald-400",
      accent: "from-emerald-600 to-teal-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <Breadcrumbs
          items={[
            { label: "Tableau de bord", href: "/tableau-de-bord" },
            { label: "Rapports" },
          ]}
        />
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Rapports &amp; TVA
        </h1>
        <p className="mt-0.5 text-[13.5px] text-muted">
          Synthèse de votre chiffre d&apos;affaires HT/TTC, TVA facturée et
          meilleurs clients.
        </p>
      </div>

      {/* 4 cartes synthèse animées */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Reveal key={card.label} delayMs={idx * 70}>
              <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-md active:scale-[0.985]">
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-70 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100",
                    card.accent
                  )}
                />
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3",
                    card.iconTone
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="mt-4">
                  <p className="text-xs font-medium text-muted">{card.label}</p>
                  <p
                    className={cn(
                      "mt-1 text-xl font-bold tracking-tight tabular-nums",
                      card.valueClass
                    )}
                  >
                    {card.value}
                  </p>
                </div>
                <p className="mt-3 border-t border-border/60 pt-2.5 text-[11.5px] text-muted">
                  {card.helper}
                </p>
              </article>
            </Reveal>
          );
        })}
      </div>

      {/* Classement clients avec barres animées + vue mobile */}
      <Reveal delayMs={140}>
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Coins className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[15px] font-bold text-foreground">
                  Chiffre d&apos;affaires par client
                </h2>
                <p className="text-xs text-muted">
                  Part du volume facturé et taux d&apos;encaissement par client
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <FilterPill
                active={sortBy === "billed"}
                onClick={() => setSortBy("billed")}
              >
                Tri : Facturé
              </FilterPill>
              <FilterPill
                active={sortBy === "paid"}
                onClick={() => setSortBy("paid")}
              >
                Tri : Encaissé
              </FilterPill>
            </div>
          </div>

          {/* Tableau desktop */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-[11.5px] font-semibold uppercase tracking-wider text-muted">
                  <th className="py-2.5 pr-3">Client</th>
                  <th className="px-3 py-2.5 text-center">Factures</th>
                  <th className="px-3 py-2.5">Part CA</th>
                  <th className="px-3 py-2.5 text-right">Facturé TTC</th>
                  <th className="py-2.5 pl-3 text-right">Encaissé</th>
                </tr>
              </thead>
              <tbody key={sortBy} className="divide-y divide-border/70">
                {sortedClients.map((c, idx) => {
                  const sharePct =
                    totalTTC > 0 ? Math.round((c.billed / totalTTC) * 100) : 0;
                  const barWidth = Math.max(
                    6,
                    Math.round((c.billed / maxBilled) * 100)
                  );
                  return (
                    <tr
                      key={c.name}
                      style={{ animationDelay: `${idx * 45}ms` }}
                      className="animate-fade-up transition-colors hover:bg-surface-subtle/50"
                    >
                      <td className="py-3.5 pr-3 font-semibold text-foreground">
                        {c.name}
                      </td>
                      <td className="px-3 py-3.5 text-center text-muted tabular-nums">
                        {c.count}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 w-28 overflow-hidden rounded-full bg-surface-subtle">
                            <div
                              style={{ width: `${barWidth}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-primary to-blue-400 transition-all duration-500"
                            />
                          </div>
                          <span className="text-xs font-semibold text-muted tabular-nums">
                            {sharePct} %
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground">
                        {formatFCFA(c.billed)}
                      </td>
                      <td className="py-3.5 pl-3 text-right font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatFCFA(c.paid)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Cartes empilées animées sur mobile */}
          <div key={`m-${sortBy}`} className="space-y-3 md:hidden">
            {sortedClients.map((c, idx) => {
              const sharePct =
                totalTTC > 0 ? Math.round((c.billed / totalTTC) * 100) : 0;
              const paidPct =
                c.billed > 0 ? Math.round((c.paid / c.billed) * 100) : 0;
              return (
                <div
                  key={c.name}
                  style={{ animationDelay: `${idx * 50}ms` }}
                  className="animate-fade-up rounded-xl border border-border/80 bg-surface-subtle/40 p-3.5 transition-all active:scale-[0.985]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {c.name}
                      </p>
                      <p className="text-xs text-muted">
                        {c.count} facture{c.count > 1 ? "s" : ""} · {sharePct}{" "}
                        % du CA
                      </p>
                    </div>
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary tabular-nums">
                      {paidPct} % payé
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      style={{ width: `${Math.max(6, paidPct)}%` }}
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
                    <span className="text-muted">
                      Facturé :{" "}
                      <strong className="text-foreground">
                        {formatFCFA(c.billed)}
                      </strong>
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {formatFCFA(c.paid)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
