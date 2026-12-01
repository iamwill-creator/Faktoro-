"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CreditCard,
  ReceiptText,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { FilterPill } from "@/components/shared/filter-pill";
import { Reveal } from "@/components/shared/reveal";
import {
  PAYMENT_METHOD_LABELS,
  type Payment,
  type PaymentMethod,
} from "@/lib/data/types";
import { formatDateFR, formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";

export function PaymentsView({ payments }: { payments: Payment[] }) {
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | "all">(
    "all"
  );
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const usedMethods = useMemo(() => {
    const counts = new Map<PaymentMethod, number>();
    for (const p of payments) {
      counts.set(p.method, (counts.get(p.method) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (methodFilter !== "all" && p.method !== methodFilter) return false;
      if (!q) return true;
      return (
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        PAYMENT_METHOD_LABELS[p.method].toLowerCase().includes(q)
      );
    });
  }, [payments, methodFilter, search]);

  const totalReceived = filtered.reduce((sum, p) => sum + p.amount, 0);
  const averagePayment =
    filtered.length > 0 ? Math.round(totalReceived / filtered.length) : 0;
  const topMethod = usedMethods[0]?.[0];

  const kpis = [
    {
      label: "Total encaissé",
      value: formatFCFA(totalReceived),
      helper: `${filtered.length} encaissement${filtered.length > 1 ? "s" : ""} affiché${filtered.length > 1 ? "s" : ""}`,
      icon: Wallet,
      iconTone:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
      accent: "from-emerald-600 to-teal-400",
    },
    {
      label: "Encaissement moyen",
      value: formatFCFA(averagePayment),
      helper: "Moyenne par transaction",
      icon: ReceiptText,
      iconTone:
        "bg-primary-soft text-primary dark:bg-primary/15 dark:text-blue-400",
      accent: "from-primary to-blue-400",
    },
    {
      label: "Canal principal",
      value: topMethod ? PAYMENT_METHOD_LABELS[topMethod] : "—",
      helper: topMethod
        ? `${usedMethods[0][1]} transaction${usedMethods[0][1] > 1 ? "s" : ""}`
        : "Aucun paiement",
      icon: CreditCard,
      iconTone:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
      accent: "from-amber-500 to-orange-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <Breadcrumbs
          items={[
            { label: "Tableau de bord", href: "/tableau-de-bord" },
            { label: "Paiements" },
          ]}
        />
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Paiements reçus
        </h1>
        <p className="mt-0.5 text-[13.5px] text-muted">
          Journal de vos encaissements Mobile Money, virements et espèces.
        </p>
      </div>

      {/* 3 cartes KPI animées */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Reveal key={card.label} delayMs={idx * 70}>
              <article className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-md active:scale-[0.985]">
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-70 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100",
                    card.accent
                  )}
                />
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3",
                      card.iconTone
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                </div>
                <p className="mt-3 text-xs font-medium text-muted">
                  {card.label}
                </p>
                <p className="mt-1 text-xl font-bold tracking-tight text-foreground tabular-nums">
                  {card.value}
                </p>
                <p className="mt-2 border-t border-border/60 pt-2 text-[11.5px] text-muted">
                  {card.helper}
                </p>
              </article>
            </Reveal>
          );
        })}
      </div>

      <Reveal delayMs={120}>
        <section className="rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          {/* Filtres par moyen de paiement + loupe animée */}
          <div className="flex flex-col gap-3 border-b border-border/80 bg-surface-subtle/35 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterPill
                active={methodFilter === "all"}
                count={payments.length}
                onClick={() => setMethodFilter("all")}
              >
                Tous
              </FilterPill>
              {usedMethods.map(([method, count]) => (
                <FilterPill
                  key={method}
                  active={methodFilter === method}
                  count={count}
                  onClick={() => setMethodFilter(method)}
                >
                  {PAYMENT_METHOD_LABELS[method]}
                </FilterPill>
              ))}
            </div>

            <div
              className={cn(
                "group flex w-full items-center rounded-xl border bg-surface px-2.5 py-1.5 shadow-2xs transition-all duration-200 lg:w-72",
                searchFocused || search
                  ? "border-primary ring-3 ring-primary/15"
                  : "border-border hover:border-primary/40"
              )}
            >
              <span
                className={cn(
                  "mr-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                  searchFocused || search
                    ? "bg-primary text-white"
                    : "bg-surface-subtle text-muted group-hover:bg-primary-soft group-hover:text-primary"
                )}
              >
                <Search
                  className={cn(
                    "h-3.5 w-3.5",
                    searchFocused || search
                      ? "animate-loupe-active"
                      : "animate-loupe-hover"
                  )}
                />
              </span>
              <input
                type="search"
                value={search}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Facture, client ou référence..."
                className="w-full bg-transparent text-xs font-medium text-foreground placeholder:text-muted-light focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Effacer la recherche"
                  className="ml-1 rounded-md p-0.5 text-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted">
              Aucun paiement ne correspond à vos critères.
            </div>
          ) : (
            <div key={`${methodFilter}-${filtered.length}`}>
              {/* Tableau desktop / tablette */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle/60 text-[11.5px] font-semibold uppercase tracking-wider text-muted">
                      <th className="py-3 pr-3 pl-5">Date</th>
                      <th className="px-3 py-3">Facture</th>
                      <th className="px-3 py-3">Client</th>
                      <th className="px-3 py-3">Moyen</th>
                      <th className="px-3 py-3">Référence</th>
                      <th className="py-3 pr-5 pl-3 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {filtered.map((p, idx) => (
                      <tr
                        key={p.id}
                        style={{ animationDelay: `${idx * 40}ms` }}
                        className="animate-fade-up transition-colors hover:bg-surface-subtle/60"
                      >
                        <td className="py-3.5 pr-3 pl-5 whitespace-nowrap text-muted tabular-nums">
                          {formatDateFR(p.paidOn)}
                        </td>
                        <td className="px-3 py-3.5 font-semibold whitespace-nowrap">
                          <Link
                            href={`/factures/${p.invoiceId}`}
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <span>{p.invoiceNumber}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </td>
                        <td className="px-3 py-3.5 font-medium text-foreground">
                          {p.clientName}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <span className="rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-foreground">
                            {PAYMENT_METHOD_LABELS[p.method]}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-muted">
                          {p.reference || "—"}
                        </td>
                        <td className="py-3.5 pr-5 pl-3 text-right font-bold whitespace-nowrap text-emerald-600 tabular-nums dark:text-emerald-400">
                          +{formatFCFA(p.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cartes empilées responsives sur mobile */}
              <div className="divide-y divide-border/70 md:hidden">
                {filtered.map((p, idx) => (
                  <Link
                    key={p.id}
                    href={`/factures/${p.invoiceId}`}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className="animate-fade-up block space-y-2.5 p-4 transition-all duration-200 hover:bg-surface-subtle/50 active:scale-[0.985]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {p.clientName}
                        </p>
                        <p className="text-xs font-medium text-primary">
                          {p.invoiceNumber} · {formatDateFR(p.paidOn)}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                        +{formatFCFA(p.amount)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-subtle/70 px-3 py-2 text-xs">
                      <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-medium text-foreground">
                        {PAYMENT_METHOD_LABELS[p.method]}
                      </span>
                      <span className="truncate text-muted">
                        Réf : {p.reference || "—"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </Reveal>
    </div>
  );
}
