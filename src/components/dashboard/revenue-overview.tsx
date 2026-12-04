"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import {
  INVOICE_STATUS_META,
  getInvoiceDisplayStatus,
  type InvoiceDisplayStatus,
} from "@/lib/invoice/status";
import type {
  Invoice,
  RevenueGranularity,
  RevenuePoint,
} from "@/lib/data/types";
import { formatAmountNumber, formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";

interface RevenueOverviewProps {
  monthlyData?: RevenuePoint[];
  allInvoices?: Invoice[];
  invoices: Invoice[];
  timezone: string;
  todayIso: string;
  periodKey?: string;
}

const MONTHS_FR = [
  { short: "Jan", full: "Janvier" },
  { short: "Fév", full: "Février" },
  { short: "Mar", full: "Mars" },
  { short: "Avr", full: "Avril" },
  { short: "Mai", full: "Mai" },
  { short: "Juin", full: "Juin" },
  { short: "Juil", full: "Juillet" },
  { short: "Août", full: "Août" },
  { short: "Sep", full: "Septembre" },
  { short: "Oct", full: "Octobre" },
  { short: "Nov", full: "Novembre" },
  { short: "Déc", full: "Décembre" },
];

function buildRealRevenueSeries(
  sourceInvoices: Invoice[],
  todayIso: string,
  granularity: RevenueGranularity
): { title: string; subtitle: string; points: RevenuePoint[] } {
  const activeYear = Number(todayIso.slice(0, 4)) || new Date().getFullYear();
  const issued = sourceInvoices.filter(
    (inv) => inv.status !== "draft" && inv.status !== "cancelled"
  );

  if (granularity === "monthly") {
    const points: RevenuePoint[] = MONTHS_FR.map((m) => ({
      label: m.short,
      fullLabel: `${m.full} ${activeYear}`,
      billed: 0,
      paid: 0,
    }));
    for (const inv of issued) {
      const y = Number(inv.issueDate.slice(0, 4));
      const m = Number(inv.issueDate.slice(5, 7));
      if (y === activeYear && m >= 1 && m <= 12) {
        points[m - 1].billed += inv.total;
        points[m - 1].paid += inv.amountPaid;
      }
    }
    return {
      title: "Chiffre d'affaires mensuel",
      subtitle: `Comparaison mensuelle ${activeYear} entre montants facturés et encaissements réels (FCFA)`,
      points,
    };
  }

  if (granularity === "quarterly") {
    const points: RevenuePoint[] = [
      { label: "T1", fullLabel: `1er trimestre ${activeYear}`, billed: 0, paid: 0 },
      { label: "T2", fullLabel: `2e trimestre ${activeYear}`, billed: 0, paid: 0 },
      { label: "T3", fullLabel: `3e trimestre ${activeYear}`, billed: 0, paid: 0 },
      { label: "T4", fullLabel: `4e trimestre ${activeYear}`, billed: 0, paid: 0 },
    ];
    for (const inv of issued) {
      const y = Number(inv.issueDate.slice(0, 4));
      const m = Number(inv.issueDate.slice(5, 7));
      if (y === activeYear && m >= 1 && m <= 12) {
        const q = Math.floor((m - 1) / 3);
        points[q].billed += inv.total;
        points[q].paid += inv.amountPaid;
      }
    }
    return {
      title: "Chiffre d'affaires trimestriel",
      subtitle: `Comparaison trimestrielle ${activeYear} entre montants facturés et encaissements réels (FCFA)`,
      points,
    };
  }

  const yearsSet = new Set<number>([activeYear - 2, activeYear - 1, activeYear]);
  for (const inv of issued) {
    const y = Number(inv.issueDate.slice(0, 4));
    if (y > 2000) yearsSet.add(y);
  }
  const years = Array.from(yearsSet).sort((a, b) => a - b);
  const points: RevenuePoint[] = years.map((y) => ({
    label: String(y),
    fullLabel: `Année ${y}`,
    billed: 0,
    paid: 0,
  }));
  const indexByYear = new Map(years.map((y, idx) => [y, idx]));
  for (const inv of issued) {
    const y = Number(inv.issueDate.slice(0, 4));
    const idx = indexByYear.get(y);
    if (idx !== undefined) {
      points[idx].billed += inv.total;
      points[idx].paid += inv.amountPaid;
    }
  }
  return {
    title: "Chiffre d'affaires annuel",
    subtitle: "Évolution annuelle réelle entre montants facturés et encaissements (FCFA)",
    points,
  };
}

const STATUS_ORDER: InvoiceDisplayStatus[] = [
  "paid",
  "partial",
  "sent",
  "overdue",
  "draft",
  "cancelled",
];

const STATUS_HEX_COLORS: Record<InvoiceDisplayStatus, string> = {
  paid: "#10B981",
  partial: "#3B82F6",
  sent: "#F59E0B",
  overdue: "#EF4444",
  draft: "#94A3B8",
  cancelled: "#52525B",
};

const GRANULARITY_OPTIONS: {
  key: RevenueGranularity;
  menuLabel: string;
}[] = [
    { key: "monthly", menuLabel: "Chiffre d'affaires mensuel" },
    { key: "quarterly", menuLabel: "Chiffre d'affaires trimestriel" },
    { key: "yearly", menuLabel: "Chiffre d'affaires annuel" },
  ];

export function RevenueOverview({
  allInvoices,
  invoices,
  timezone,
  todayIso,
}: RevenueOverviewProps) {
  const [granularity, setGranularity] = useState<RevenueGranularity>("monthly");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeBar, setActiveBar] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] =
    useState<InvoiceDisplayStatus | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  function handleBarPointerEnter(
    e: React.PointerEvent<HTMLElement>,
    label: string
  ) {
    if (e.pointerType === "mouse") {
      setActiveBar(label);
    }
  }

  function handleBarPointerLeave(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType === "mouse") {
      setActiveBar(null);
    }
  }

  function handleStatusPointerEnter(
    e: React.PointerEvent<SVGElement | HTMLElement>,
    status: InvoiceDisplayStatus
  ) {
    if (e.pointerType === "mouse") {
      setActiveStatus(status);
    }
  }

  function handleStatusPointerLeave(
    e: React.PointerEvent<SVGElement | HTMLElement>
  ) {
    if (e.pointerType === "mouse") {
      setActiveStatus(null);
    }
  }

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const currentSeries = buildRealRevenueSeries(
    allInvoices ?? invoices,
    todayIso,
    granularity
  );
  const points = currentSeries.points;

  const maxAmount = Math.max(...points.flatMap((d) => [d.billed, d.paid]), 1);
  const totalSeriesBilled = points.reduce((s, p) => s + p.billed, 0);
  const totalSeriesPaid = points.reduce((s, p) => s + p.paid, 0);
  const totalSeriesRate =
    totalSeriesBilled > 0
      ? Math.round((totalSeriesPaid / totalSeriesBilled) * 100)
      : 0;

  const activePoint = activeBar
    ? points.find((p) => p.label === activeBar) ?? null
    : null;
  const activePointRate =
    activePoint && activePoint.billed > 0
      ? Math.round((activePoint.paid / activePoint.billed) * 100)
      : 0;

  const totalInvoicesCount = invoices.length;
  const safeDenom = Math.max(totalInvoicesCount, 1);

  const statusCounts = STATUS_ORDER.map((status) => {
    const matching = invoices.filter((inv) => {
      const display = getInvoiceDisplayStatus({
        status: inv.status,
        dueDate: inv.dueDate,
        timezone,
        todayIso,
      });
      return display === status;
    });

    const rawPct =
      totalInvoicesCount > 0 ? (matching.length / totalInvoicesCount) * 100 : 0;

    return {
      status,
      meta: INVOICE_STATUS_META[status],
      color: STATUS_HEX_COLORS[status],
      count: matching.length,
      pct: Math.round(rawPct),
      amount: matching.reduce((sum, inv) => sum + inv.total, 0),
    };
  });

  // Calcul géométrique pur des segments du camembert
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const nonEmptyStatuses = statusCounts.filter((s) => s.count > 0);
  const pieSegments = nonEmptyStatuses.map((s, idx) => {
    const previousCount = nonEmptyStatuses
      .slice(0, idx)
      .reduce((acc, prev) => acc + prev.count, 0);
    const cumulativeFraction = previousCount / safeDenom;
    const fraction = s.count / safeDenom;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeFraction * circumference;
    return {
      ...s,
      dashArray: `${dashLength} ${circumference}`,
      dashOffset,
    };
  });

  const activeSlice = activeStatus
    ? statusCounts.find((s) => s.status === activeStatus)
    : null;

  return (
    <section
      aria-label="Statuts des factures et chiffre d'affaires"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* 1. Statuts des factures + Camembert en pourcentage (placé EN PREMIER) */}
      <Reveal delayMs={80} className="lg:col-span-5 xl:col-span-4">
        <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-shadow duration-300 hover:shadow-sm">
          <div>
            <div>
              <h2 className="text-[15.5px] font-bold text-foreground">
                Statuts des factures
              </h2>
              <p className="text-xs text-muted">
                Répartition automatique sur {invoices.length} facture
                {invoices.length > 1 ? "s" : ""}
              </p>
            </div>

            <div className="mt-4 space-y-2.5">
              {statusCounts.map(({ status, meta, count, amount, pct }) => {
                const isHighlighted = activeStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onPointerEnter={(e) => handleStatusPointerEnter(e, status)}
                    onPointerLeave={handleStatusPointerLeave}
                    onClick={() =>
                      setActiveStatus((prev) =>
                        prev === status ? null : status
                      )
                    }
                    className={cn(
                      "block w-full touch-manipulation rounded-lg px-2 py-1.5 text-left transition-colors duration-150",
                      isHighlighted
                        ? "bg-surface-subtle ring-1 ring-border"
                        : "sm:hover:bg-surface-subtle/60"
                    )}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-foreground">
                        <span
                          className={cn("h-2 w-2 rounded-full", meta.dotClass)}
                          aria-hidden="true"
                        />
                        {meta.label}
                      </span>
                      <span className="tabular-nums text-muted">
                        <strong className="font-semibold text-foreground">
                          {count}
                        </strong>{" "}
                        · {formatFCFA(amount)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        style={{
                          width: `${Math.max(count > 0 ? 6 : 0, pct)}%`,
                        }}
                        className={cn(
                          "h-full rounded-full transition-all duration-500 ease-out",
                          meta.dotClass
                        )}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Camembert interactif en pourcentage (hover desktop + tap mobile) */}
          <div className="mt-5 border-t border-border/80 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Répartition en pourcentage
              </h3>
              <span className="text-[11px] font-medium text-muted-light">
                Touchez une part
              </span>
            </div>

            {totalInvoicesCount === 0 ? (
              <p className="py-4 text-center text-xs text-muted">
                Aucune facture sur la période sélectionnée.
              </p>
            ) : (
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="relative h-36 w-36 shrink-0">
                  <svg
                    viewBox="0 0 110 110"
                    className="h-full w-full -rotate-90 overflow-visible"
                    role="img"
                    aria-label="Camembert des statuts de factures en pourcentage"
                  >
                    <circle
                      cx="55"
                      cy="55"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="16"
                      className="text-surface-subtle"
                    />
                    {pieSegments.map((seg) => {
                      const isActive = activeStatus === seg.status;
                      return (
                        <circle
                          key={seg.status}
                          cx="55"
                          cy="55"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={isActive ? 20 : 16}
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                          aria-label={`${seg.meta.label} : ${seg.pct} % (${seg.count})`}
                          className="cursor-pointer transition-all duration-300"
                          onPointerEnter={(e) =>
                            handleStatusPointerEnter(e, seg.status)
                          }
                          onPointerLeave={handleStatusPointerLeave}
                          onClick={() =>
                            setActiveStatus((prev) =>
                              prev === seg.status ? null : seg.status
                            )
                          }
                        />
                      );
                    })}
                  </svg>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
                    <span className="text-lg font-extrabold leading-tight text-foreground tabular-nums transition-all duration-200">
                      {activeSlice ? `${activeSlice.pct} %` : "100 %"}
                    </span>
                    <span className="mt-0.5 max-w-[78px] truncate text-[10px] font-medium text-muted">
                      {activeSlice
                        ? activeSlice.meta.label
                        : `${totalInvoicesCount} fact.`}
                    </span>
                  </div>
                </div>

                <div className="grid w-full flex-1 grid-cols-2 gap-1.5 sm:grid-cols-1">
                  {statusCounts
                    .filter((s) => s.count > 0)
                    .map((s) => {
                      const isActive = activeStatus === s.status;
                      return (
                        <button
                          key={s.status}
                          type="button"
                          onPointerEnter={(e) =>
                            handleStatusPointerEnter(e, s.status)
                          }
                          onPointerLeave={handleStatusPointerLeave}
                          onClick={() =>
                            setActiveStatus((prev) =>
                              prev === s.status ? null : s.status
                            )
                          }
                          className={cn(
                            "flex touch-manipulation items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] transition-colors duration-150",
                            isActive
                              ? "border-primary/40 bg-primary-soft/60 shadow-2xs"
                              : "border-border/60 bg-surface-subtle/40 sm:hover:bg-surface-subtle"
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            <span
                              style={{ backgroundColor: s.color }}
                              className="h-2.5 w-2.5 shrink-0 rounded-xs"
                            />
                            <span className="truncate font-medium text-foreground">
                              {s.meta.label}
                            </span>
                          </span>
                          <span className="ml-2 shrink-0 font-bold text-foreground tabular-nums">
                            {s.pct} %
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      </Reveal>

      {/* 2. Graphique Chiffre d'affaires avec menu déroulant Mensuel / Trimestriel / Annuel (placé APRÈS) */}
      <Reveal delayMs={150} className="lg:col-span-7 xl:col-span-8">
        <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-shadow duration-300 hover:shadow-sm">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div ref={dropdownRef} className="relative inline-block">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((o) => !o)}
                    aria-haspopup="listbox"
                    aria-expanded={dropdownOpen}
                    className="group inline-flex touch-manipulation items-center gap-2 rounded-xl border border-transparent py-1 pr-2 text-left text-[15.5px] font-bold text-foreground transition-colors sm:-ml-2 sm:px-2 sm:hover:border-border sm:hover:bg-surface-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span>{currentSeries.title}</span>
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200",
                          dropdownOpen && "rotate-180"
                        )}
                      />
                    </span>
                  </button>

                  {dropdownOpen && (
                    <div
                      role="listbox"
                      aria-label="Périodicité du chiffre d'affaires"
                      className="animate-pop-in absolute top-full left-0 z-30 mt-1.5 w-72 max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-xl"
                    >
                      {GRANULARITY_OPTIONS.map((opt) => {
                        const active = opt.key === granularity;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => {
                              setGranularity(opt.key);
                              setActiveBar(null);
                              setDropdownOpen(false);
                            }}
                            className={cn(
                              "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors active:scale-[0.98]",
                              active
                                ? "bg-primary-soft text-primary font-semibold"
                                : "text-foreground hover:bg-surface-subtle"
                            )}
                          >
                            <span>{opt.menuLabel}</span>
                            {active && (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="mt-0.5 text-xs text-muted">
                  {currentSeries.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-medium text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-primary" />
                  Facturé
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                  Encaissé
                </span>
              </div>
            </div>

            {/* Résumé Desktop (inchangé sur PC) */}
            <div className="mt-4 hidden flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-border/70 bg-surface-subtle/50 px-3.5 py-2.5 text-xs sm:flex">
              <div>
                <span className="text-muted">Total facturé : </span>
                <strong className="font-bold text-foreground tabular-nums">
                  {formatFCFA(totalSeriesBilled)}
                </strong>
              </div>
              <span className="text-border-strong">•</span>
              <div>
                <span className="text-muted">Total encaissé : </span>
                <strong className="font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                  {formatFCFA(totalSeriesPaid)}
                </strong>
              </div>
            </div>

            {/* Encart Mobile à hauteur 100 % fixe (zéro saut vertical au clic ou au scroll) */}
            <div
              className={cn(
                "mt-4 rounded-xl border p-3 text-xs transition-colors duration-150 sm:hidden",
                activePoint
                  ? "border-primary/30 bg-primary-soft/40 dark:bg-primary/10"
                  : "border-border/70 bg-surface-subtle/50"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-bold text-foreground">
                  {activePoint
                    ? activePoint.fullLabel
                    : "Total période · Touchez une barre"}
                </span>
                <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold text-foreground tabular-nums ring-1 ring-border">
                  Taux : {activePoint ? activePointRate : totalSeriesRate} %
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
                <div className="min-w-0 rounded-lg bg-surface/90 px-2.5 py-1.5 ring-1 ring-border/70">
                  <span className="block text-[10.5px] text-muted">
                    Facturé
                  </span>
                  <span className="block truncate font-bold text-primary">
                    {formatAmountNumber(
                      activePoint ? activePoint.billed : totalSeriesBilled
                    )}{" "}
                    FCFA
                  </span>
                </div>
                <div className="min-w-0 rounded-lg bg-surface/90 px-2.5 py-1.5 ring-1 ring-border/70">
                  <span className="block text-[10.5px] text-muted">
                    Encaissé
                  </span>
                  <span className="block truncate font-bold text-emerald-600 dark:text-emerald-400">
                    {formatAmountNumber(
                      activePoint ? activePoint.paid : totalSeriesPaid
                    )}{" "}
                    FCFA
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            key={granularity}
            style={{
              gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))`,
            }}
            className={cn(
              "mt-4 grid h-56 touch-pan-y select-none items-end pt-4 sm:mt-6 sm:h-60 sm:pt-8",
              points.length > 6 ? "gap-1 sm:gap-2.5" : "gap-2 sm:gap-5"
            )}
          >
            {points.map((point, idx) => {
              const billedPct = Math.max(
                8,
                Math.round((point.billed / maxAmount) * 100)
              );
              const paidPct = Math.max(
                8,
                Math.round((point.paid / maxAmount) * 100)
              );
              const isSelected = activeBar === point.label;
              const rate =
                point.billed > 0
                  ? Math.round((point.paid / point.billed) * 100)
                  : 0;
              const tooltipAlignClass =
                idx <= 1
                  ? "sm:left-0 sm:translate-x-0"
                  : idx >= points.length - 2
                    ? "sm:right-0 sm:left-auto sm:translate-x-0"
                    : "sm:left-1/2 sm:-translate-x-1/2";

              return (
                <button
                  key={point.label}
                  type="button"
                  onPointerEnter={(e) => handleBarPointerEnter(e, point.label)}
                  onPointerLeave={handleBarPointerLeave}
                  onClick={() =>
                    setActiveBar((prev) =>
                      prev === point.label ? null : point.label
                    )
                  }
                  className="group relative flex h-full min-w-0 touch-manipulation flex-col items-center justify-end focus:outline-none"
                >
                  {isSelected && (
                    <div
                      className={cn(
                        "animate-pop-in pointer-events-none absolute -top-2 z-20 hidden w-48 -translate-y-full rounded-xl border border-border bg-surface p-2.5 text-left text-[11px] shadow-xl sm:block",
                        tooltipAlignClass
                      )}
                    >
                      <p className="font-semibold text-foreground">
                        {point.fullLabel}
                      </p>
                      <div className="mt-1.5 space-y-1 tabular-nums">
                        <p className="flex justify-between gap-2 text-muted">
                          <span>Facturé :</span>
                          <span className="font-semibold text-primary">
                            {formatAmountNumber(point.billed)} FCFA
                          </span>
                        </p>
                        <p className="flex justify-between gap-2 text-muted">
                          <span>Encaissé :</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {formatAmountNumber(point.paid)} FCFA
                          </span>
                        </p>
                        <p className="flex justify-between gap-2 border-t border-border/70 pt-1 text-muted">
                          <span>Taux :</span>
                          <span className="font-bold text-foreground">
                            {rate} %
                          </span>
                        </p>
                      </div>
                    </div>
                  )}

                  <div
                    className={cn(
                      "flex h-[84%] w-full items-end justify-center",
                      points.length > 6 ? "gap-0.5 sm:gap-1" : "gap-1.5 sm:gap-2"
                    )}
                  >
                    <div
                      style={{
                        height: `${billedPct}%`,
                        animationDelay: `${idx * 35}ms`,
                      }}
                      className={cn(
                        "animate-bar-grow rounded-t-lg bg-gradient-to-t from-primary to-blue-400 shadow-2xs transition-all duration-300 group-hover:scale-x-105 group-hover:brightness-105",
                        points.length <= 4
                          ? "w-6 sm:w-9"
                          : points.length > 6
                            ? "w-2 sm:w-3.5"
                            : "w-3.5 sm:w-5",
                        isSelected && "scale-x-110 brightness-110"
                      )}
                      title={`Facturé : ${formatFCFA(point.billed)}`}
                    />
                    <div
                      style={{
                        height: `${paidPct}%`,
                        animationDelay: `${idx * 35 + 50}ms`,
                      }}
                      className={cn(
                        "animate-bar-grow rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-2xs transition-all duration-300 group-hover:scale-x-105 group-hover:brightness-105",
                        points.length <= 4
                          ? "w-6 sm:w-9"
                          : points.length > 6
                            ? "w-2 sm:w-3.5"
                            : "w-3.5 sm:w-5",
                        isSelected && "scale-x-110 brightness-110"
                      )}
                      title={`Encaissé : ${formatFCFA(point.paid)}`}
                    />
                  </div>

                  <span
                    className={cn(
                      "mt-2.5 truncate font-semibold transition-colors",
                      points.length > 6
                        ? "text-[9.5px] sm:text-[11px]"
                        : "text-[11.5px]",
                      isSelected
                        ? "text-primary"
                        : "text-muted group-hover:text-foreground"
                    )}
                  >
                    {point.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
