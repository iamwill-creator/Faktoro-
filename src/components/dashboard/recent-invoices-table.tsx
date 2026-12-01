"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Eye,
  Link2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { FilterPill } from "@/components/shared/filter-pill";
import { Reveal } from "@/components/shared/reveal";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import type { Invoice } from "@/lib/data/types";
import {
  getInvoiceDisplayStatus,
  type InvoiceDisplayStatus,
} from "@/lib/invoice/status";
import { formatDateFR, formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";

type FilterKey = "all" | "overdue" | "pending" | "paid" | "draft";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "overdue", label: "En retard" },
  { key: "pending", label: "En attente" },
  { key: "paid", label: "Payées" },
  { key: "draft", label: "Brouillons" },
];

const AVATAR_TONES = [
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

interface RecentInvoicesTableProps {
  invoices: Invoice[];
  timezone: string;
  todayIso: string;
  activePeriodLabel: string;
  periodKey: string;
}

export function RecentInvoicesTable({
  invoices,
  timezone,
  todayIso,
  activePeriodLabel,
  periodKey,
}: RecentInvoicesTableProps) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const enriched = useMemo(() => {
    return invoices.map((inv, index) => {
      const displayStatus: InvoiceDisplayStatus = getInvoiceDisplayStatus({
        status: inv.status,
        dueDate: inv.dueDate,
        timezone,
        todayIso,
      });
      const balanceDue =
        inv.status === "cancelled"
          ? 0
          : Math.max(0, inv.total - inv.amountPaid);

      return {
        ...inv,
        displayStatus,
        balanceDue,
        initials: getInitials(inv.clientSnapshot.name),
        avatarClass: AVATAR_TONES[index % AVATAR_TONES.length],
      };
    });
  }, [invoices, timezone, todayIso]);

  const filterCounts = useMemo(() => {
    return {
      all: enriched.length,
      overdue: enriched.filter((i) => i.displayStatus === "overdue").length,
      pending: enriched.filter(
        (i) => i.displayStatus === "sent" || i.displayStatus === "partial"
      ).length,
      paid: enriched.filter((i) => i.displayStatus === "paid").length,
      draft: enriched.filter((i) => i.displayStatus === "draft").length,
    };
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((inv) => {
      if (filter === "overdue" && inv.displayStatus !== "overdue") return false;
      if (
        filter === "pending" &&
        inv.displayStatus !== "sent" &&
        inv.displayStatus !== "partial"
      ) {
        return false;
      }
      if (filter === "paid" && inv.displayStatus !== "paid") return false;
      if (filter === "draft" && inv.displayStatus !== "draft") return false;

      if (!q) return true;
      return (
        (inv.number ?? "brouillon").toLowerCase().includes(q) ||
        inv.clientSnapshot.name.toLowerCase().includes(q) ||
        inv.clientSnapshot.city.toLowerCase().includes(q)
      );
    });
  }, [enriched, filter, search]);

  async function copyPublicLink(inv: Invoice) {
    if (!inv.publicToken) return;
    const url = `${window.location.origin}/facture/${inv.publicToken}`;
    await navigator.clipboard.writeText(url);
    toast.success(`Lien public de ${inv.number} copié.`);
  }

  return (
    <Reveal delayMs={120}>
      <section
        aria-label="Factures de la période"
        className="rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-shadow duration-300 hover:shadow-sm"
      >
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15.5px] font-bold text-foreground">
                Factures
              </h2>
              <span
                key={periodKey}
                className="animate-pop-in inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary dark:bg-primary/20 dark:text-blue-300"
              >
                <Calendar className="h-3 w-3" />
                <span>{activePeriodLabel}</span>
                <span>· {invoices.length}</span>
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              Factures filtrées selon la période choisie ci-dessus. Le statut « En
              retard » est calculé automatiquement.
            </p>
          </div>

          <Link
            href="/factures"
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary-hover"
          >
            <span>Voir toutes les factures</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Barre de filtrage avec compteurs + loupe animée */}
        <div className="flex flex-col gap-3 border-b border-border/70 bg-surface-subtle/35 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border/80 bg-surface p-1 shadow-2xs">
            <span className="hidden items-center pr-1 pl-2 text-muted-light sm:inline-flex">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
            {FILTERS.map((item) => (
              <FilterPill
                key={item.key}
                active={filter === item.key}
                count={filterCounts[item.key]}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
              </FilterPill>
            ))}
          </div>

          <div
            className={cn(
              "group relative flex w-full items-center rounded-xl border bg-surface px-2.5 py-1.5 shadow-2xs transition-all duration-200 lg:w-76",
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
              placeholder="Filtrer par n° (FAC-...) ou client..."
              className="w-full bg-transparent text-xs font-medium text-foreground placeholder:text-muted-light focus:outline-none"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Effacer le filtre"
                className="ml-1 rounded-md p-0.5 text-muted hover:bg-surface-subtle hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="animate-fade-up px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              Aucune facture sur cette période ({activePeriodLabel})
            </p>
            <p className="mt-1 text-xs text-muted">
              Choisissez un autre mois dans le calendrier, changez d&apos;onglet
              ou effacez la recherche.
            </p>
          </div>
        ) : (
          <div key={`${periodKey}-${filter}`}>
            {/* Tableau desktop / tablette */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/60 text-[11.5px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-3 pr-3 pl-5">N° Facture</th>
                    <th className="px-3 py-3">Client</th>
                    <th className="px-3 py-3">Émission</th>
                    <th className="px-3 py-3">Échéance</th>
                    <th className="px-3 py-3">Statut</th>
                    <th className="px-3 py-3 text-right">Montant TTC</th>
                    <th className="px-3 py-3 text-right">Reste dû</th>
                    <th className="py-3 pr-5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {filtered.map((inv, idx) => (
                    <tr
                      key={inv.id}
                      style={{ animationDelay: `${idx * 35}ms` }}
                      className="animate-fade-up group transition-colors hover:bg-surface-subtle/60"
                    >
                      <td className="py-3.5 pr-3 pl-5 font-semibold whitespace-nowrap">
                        <Link
                          href={`/factures/${inv.id}`}
                          className="text-foreground transition-colors hover:text-primary"
                        >
                          {inv.number ?? (
                            <span className="text-muted italic">
                              Provisoire
                            </span>
                          )}
                        </Link>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-transform duration-200 group-hover:scale-105",
                              inv.avatarClass
                            )}
                          >
                            {inv.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {inv.clientSnapshot.name}
                            </p>
                            <p className="truncate text-[11.5px] text-muted">
                              {inv.clientSnapshot.city}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap text-muted tabular-nums">
                        {formatDateFR(inv.issueDate)}
                      </td>

                      <td
                        className={cn(
                          "px-3 py-3.5 whitespace-nowrap tabular-nums",
                          inv.displayStatus === "overdue"
                            ? "font-semibold text-danger"
                            : "text-muted"
                        )}
                      >
                        {formatDateFR(inv.dueDate)}
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <InvoiceStatusBadge status={inv.displayStatus} />
                      </td>

                      <td className="px-3 py-3.5 text-right font-semibold whitespace-nowrap text-foreground tabular-nums">
                        {formatFCFA(inv.total)}
                      </td>

                      <td
                        className={cn(
                          "px-3 py-3.5 text-right font-medium whitespace-nowrap tabular-nums",
                          inv.balanceDue > 0 ? "text-foreground" : "text-muted"
                        )}
                      >
                        {formatFCFA(inv.balanceDue)}
                      </td>

                      <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            href={`/factures/${inv.id}`}
                            aria-label={`Voir la facture ${inv.number ?? "brouillon"}`}
                            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          {inv.number && inv.publicLinkEnabled && (
                            <button
                              type="button"
                              onClick={() => copyPublicLink(inv)}
                              aria-label={`Copier le lien public de ${inv.number}`}
                              className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
                            >
                              <Link2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cartes empilées animées sur mobile */}
            <div className="divide-y divide-border/70 md:hidden">
              {filtered.map((inv, idx) => (
                <Link
                  key={inv.id}
                  href={`/factures/${inv.id}`}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className="animate-fade-up block space-y-3 p-4 transition-all duration-200 hover:bg-surface-subtle/50 active:scale-[0.985]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                          inv.avatarClass
                        )}
                      >
                        {inv.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {inv.clientSnapshot.name}
                        </p>
                        <p className="text-xs text-muted">
                          {inv.number ?? "Brouillon"} ·{" "}
                          {inv.clientSnapshot.city}
                        </p>
                      </div>
                    </div>
                    <InvoiceStatusBadge status={inv.displayStatus} />
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-surface-subtle/70 px-3 py-2 text-xs">
                    <div>
                      <span className="text-muted">Émission : </span>
                      <span className="font-medium text-foreground tabular-nums">
                        {formatDateFR(inv.issueDate)}
                      </span>
                      <span className="mx-1.5 text-border-strong">·</span>
                      <span
                        className={cn(
                          "font-medium tabular-nums",
                          inv.displayStatus === "overdue"
                            ? "font-semibold text-danger"
                            : "text-muted"
                        )}
                      >
                        Éch. {formatDateFR(inv.dueDate)}
                      </span>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-bold text-foreground">
                        {formatFCFA(inv.total)}
                      </p>
                      {inv.balanceDue > 0 && inv.balanceDue < inv.total && (
                        <p className="text-[11px] text-muted">
                          Reste : {formatFCFA(inv.balanceDue)}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </Reveal>
  );
}
