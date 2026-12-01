import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Receipt,
} from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";

interface DashboardStatCardsProps {
  totalCount: number;
  draftCount: number;
  issuedCount?: number;
  billedAmount: number;
  paidAmount: number;
  pendingAmount: number;
  overdueCount: number;
  overdueAmount: number;
  periodBadgeLabel?: string;
  animationKey?: string;
}

export function DashboardStatCards({
  totalCount,
  draftCount,
  issuedCount,
  billedAmount,
  paidAmount,
  pendingAmount,
  overdueCount,
  overdueAmount,
  periodBadgeLabel,
  animationKey,
}: DashboardStatCardsProps) {
  const collectionRate =
    billedAmount > 0 ? Math.round((paidAmount / billedAmount) * 100) : 0;
  const resolvedIssuedCount =
    issuedCount ?? Math.max(0, totalCount - draftCount);

  const cards = [
    {
      title: "Nombre total de factures",
      value: `${totalCount}`,
      unit: totalCount > 1 ? "factures" : "facture",
      helper: `${draftCount} brouillon${draftCount > 1 ? "s" : ""} · ${overdueCount} en retard`,
      badge: periodBadgeLabel ?? "Période active",
      badgeTone:
        "bg-primary-soft text-primary dark:bg-primary/15 dark:text-blue-400",
      icon: FileSpreadsheet,
      iconTone:
        "bg-primary-soft text-primary dark:bg-primary/15 dark:text-blue-400",
      accentBar: "from-primary/80 to-blue-400",
    },
    {
      title: "Montant facturé",
      value: formatFCFA(billedAmount),
      helper: "Total TTC des factures émises",
      badge: `${resolvedIssuedCount} émise${resolvedIssuedCount > 1 ? "s" : ""}`,
      badgeTone:
        "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300",
      icon: Receipt,
      iconTone:
        "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
      accentBar: "from-blue-600 to-sky-400",
    },
    {
      title: "Montant payé",
      value: formatFCFA(paidAmount),
      helper: `${collectionRate} % du montant facturé encaissé`,
      badge: `${collectionRate} % encaissé`,
      badgeTone:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
      icon: CheckCircle2,
      iconTone:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
      accentBar: "from-emerald-600 to-teal-400",
    },
    {
      title: "Montant en attente",
      value: formatFCFA(pendingAmount),
      helper:
        overdueAmount > 0
          ? `dont ${formatFCFA(overdueAmount)} en retard`
          : "Aucune facture en retard",
      badge: overdueCount > 0 ? `${overdueCount} en retard` : "À jour",
      badgeTone:
        overdueCount > 0
          ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
          : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
      icon: overdueCount > 0 ? AlertCircle : Clock,
      iconTone:
        overdueCount > 0
          ? "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
          : "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
      accentBar:
        overdueCount > 0
          ? "from-red-500 to-orange-400"
          : "from-amber-500 to-yellow-400",
    },
  ];

  return (
    <section
      aria-label="Statistiques clés"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Reveal key={card.title} delayMs={index * 70}>
            <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_10px_26px_-6px_rgba(15,23,42,0.08)] active:scale-[0.985]">
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-70 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100",
                  card.accentBar
                )}
              />

              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 group-active:scale-95",
                    card.iconTone
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold transition-transform duration-200 group-hover:scale-105",
                    card.badgeTone
                  )}
                >
                  <span className="max-w-[125px] truncate">{card.badge}</span>
                  {card.badge.startsWith("+") && (
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  )}
                </span>
              </div>

              <div
                key={`${card.title}-${animationKey ?? ""}`}
                className="animate-fade-up mt-4"
              >
                <p className="text-[13px] font-medium text-muted">
                  {card.title}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <p className="text-xl font-bold tracking-tight text-foreground tabular-nums sm:text-[22px]">
                    {card.value}
                  </p>
                  {card.unit && (
                    <span className="text-sm font-medium text-muted">
                      {card.unit}
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-3 border-t border-border/60 pt-2.5 text-xs text-muted">
                {card.helper}
              </p>
            </article>
          </Reveal>
        );
      })}
    </section>
  );
}
