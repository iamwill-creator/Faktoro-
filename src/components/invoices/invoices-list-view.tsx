"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Eye,
  Link2,
  Plus,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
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

type TabKey =
  | "all"
  | "draft"
  | "sent"
  | "partial"
  | "paid"
  | "overdue"
  | "cancelled";

type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "overdue", label: "En retard" },
  { key: "sent", label: "Envoyées" },
  { key: "partial", label: "Partiellement payées" },
  { key: "paid", label: "Payées" },
  { key: "draft", label: "Brouillons" },
  { key: "cancelled", label: "Annulées" },
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "date_desc", label: "Plus récentes d'abord" },
  { key: "date_asc", label: "Plus anciennes d'abord" },
  { key: "amount_desc", label: "Montant TTC décroissant" },
  { key: "amount_asc", label: "Montant TTC croissant" },
];

export function InvoicesListView({
  invoices,
  timezone,
  todayIso,
}: {
  invoices: Invoice[];
  timezone: string;
  todayIso: string;
}) {
  const [tab, setTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("date_desc");
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setSortOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const enriched = useMemo(() => {
    return invoices.map((inv) => {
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
      return { ...inv, displayStatus, balanceDue };
    });
  }, [invoices, timezone, todayIso]);

  const counts = useMemo(() => {
    const map: Record<TabKey, number> = {
      all: enriched.length,
      draft: 0,
      sent: 0,
      partial: 0,
      paid: 0,
      overdue: 0,
      cancelled: 0,
    };
    for (const inv of enriched) {
      map[inv.displayStatus] += 1;
    }
    return map;
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enriched.filter((inv) => {
      if (tab !== "all" && inv.displayStatus !== tab) return false;
      if (!q) return true;
      return (
        (inv.number ?? "brouillon").toLowerCase().includes(q) ||
        inv.clientSnapshot.name.toLowerCase().includes(q) ||
        inv.clientSnapshot.city.toLowerCase().includes(q)
      );
    });
    if (sortBy === "amount_desc") {
      return [...list].sort((a, b) => b.total - a.total);
    }
    if (sortBy === "amount_asc") {
      return [...list].sort((a, b) => a.total - b.total);
    }
    if (sortBy === "date_asc") {
      return [...list].sort((a, b) => a.issueDate.localeCompare(b.issueDate));
    }
    return list;
  }, [enriched, tab, search, sortBy]);

  const activeSortLabel =
    SORT_OPTIONS.find((o) => o.key === sortBy)?.label ??
    "Plus récentes d'abord";

  async function copyLink(inv: Invoice) {
    if (!inv.publicToken) return;
    await navigator.clipboard.writeText(
      `${window.location.origin}/facture/${inv.publicToken}`
    );
    toast.success(`Lien public de ${inv.number} copié.`);
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Breadcrumbs
            items={[
              { label: "Tableau de bord", href: "/tableau-de-bord" },
              { label: "Factures" },
            ]}
          />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Factures
          </h1>
          <p className="mt-0.5 text-[13.5px] text-muted">
            Suivez vos brouillons, factures émises, encaissements et retards.
          </p>
        </div>

        <Link
          href="/factures/nouvelle"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md active:scale-95 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Nouvelle facture</span>
        </Link>
      </div>

      <Reveal delayMs={60}>
        <div className="rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          {/* Onglets de statuts avec animation FilterPill uniforme */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-border p-4">
            {TABS.map((t) => (
              <FilterPill
                key={t.key}
                active={tab === t.key}
                count={counts[t.key]}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </FilterPill>
            ))}
          </div>

          {/* Barre de recherche avec loupe animée + menu déroulant de tri animé */}
          <div className="flex flex-col gap-3 border-b border-border/70 bg-surface-subtle/35 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div
              className={cn(
                "group flex w-full items-center rounded-xl border bg-surface px-2.5 py-1.5 shadow-2xs transition-all duration-200 sm:w-84",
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
                placeholder="Rechercher par n° (FAC-...), client ou ville..."
                className="w-full bg-transparent text-xs font-medium text-foreground placeholder:text-muted-light focus:outline-none"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Effacer la recherche"
                  className="ml-1 rounded-md p-0.5 text-muted hover:bg-surface-subtle hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Menu déroulant de tri animé */}
            <div ref={sortRef} className="relative w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setSortOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className={cn(
                  "group flex w-full items-center justify-between gap-2.5 rounded-xl border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm active:scale-95 sm:w-auto",
                  sortOpen
                    ? "border-primary ring-3 ring-primary/15"
                    : "border-border"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <ArrowUpDown className="h-3.5 w-3.5 text-primary transition-transform duration-200 group-hover:scale-110" />
                  <span>{activeSortLabel}</span>
                </span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-muted transition-transform duration-200",
                    sortOpen && "rotate-180 text-primary"
                  )}
                />
              </button>

              {sortOpen && (
                <div
                  role="listbox"
                  aria-label="Trier les factures"
                  className="animate-pop-in absolute top-full right-0 z-30 mt-1.5 w-full min-w-[225px] overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-xl sm:w-56"
                >
                  {SORT_OPTIONS.map((opt) => {
                    const active = opt.key === sortBy;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setSortBy(opt.key);
                          setSortOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-all duration-150 active:scale-[0.98]",
                          active
                            ? "bg-primary-soft text-primary font-semibold"
                            : "text-foreground hover:bg-surface-subtle"
                        )}
                      >
                        <span>{opt.label}</span>
                        {active && (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="animate-fade-up px-6 py-12 text-center">
              <p className="text-sm font-medium text-foreground">
                Aucune facture trouvée
              </p>
              <p className="mt-1 text-xs text-muted">
                Modifiez vos filtres ou créez une nouvelle facture.
              </p>
            </div>
          ) : (
            <div key={`${tab}-${sortBy}`}>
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
                      <th className="px-3 py-3 text-right">Total TTC</th>
                      <th className="px-3 py-3 text-right">Reste dû</th>
                      <th className="py-3 pr-5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {filtered.map((inv, idx) => (
                      <tr
                        key={inv.id}
                        style={{ animationDelay: `${idx * 35}ms` }}
                        className="animate-fade-up transition-colors hover:bg-surface-subtle/50"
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
                          <p className="font-medium text-foreground">
                            {inv.clientSnapshot.name}
                          </p>
                          <p className="text-[11.5px] text-muted">
                            {inv.clientSnapshot.city}
                          </p>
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
                        <td className="px-3 py-3.5 text-right font-medium whitespace-nowrap text-foreground tabular-nums">
                          {formatFCFA(inv.balanceDue)}
                        </td>
                        <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              href={`/factures/${inv.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Ouvrir</span>
                            </Link>
                            {inv.publicToken && inv.publicLinkEnabled && (
                              <button
                                type="button"
                                onClick={() => copyLink(inv)}
                                title="Copier le lien public"
                                className="rounded-lg p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground"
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

              {/* Cartes mobiles empilées animées */}
              <div className="divide-y divide-border/70 md:hidden">
                {filtered.map((inv, idx) => (
                  <Link
                    key={inv.id}
                    href={`/factures/${inv.id}`}
                    style={{ animationDelay: `${idx * 40}ms` }}
                    className="animate-fade-up block space-y-2.5 p-4 transition-all duration-200 hover:bg-surface-subtle/50 active:scale-[0.985]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {inv.clientSnapshot.name}
                        </p>
                        <p className="text-xs text-muted">
                          {inv.number ?? "Brouillon"} ·{" "}
                          {inv.clientSnapshot.city}
                        </p>
                      </div>
                      <InvoiceStatusBadge status={inv.displayStatus} />
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-surface-subtle/70 px-3 py-2 text-xs">
                      <span className="text-muted tabular-nums">
                        Éch.{" "}
                        <strong
                          className={
                            inv.displayStatus === "overdue"
                              ? "text-danger"
                              : "text-foreground"
                          }
                        >
                          {formatDateFR(inv.dueDate)}
                        </strong>
                      </span>
                      <span className="font-bold text-foreground tabular-nums">
                        {formatFCFA(inv.total)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </Reveal>
    </div>
  );
}
