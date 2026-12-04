"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { DashboardStatCards } from "@/components/dashboard/stat-cards";
import { RevenueOverview } from "@/components/dashboard/revenue-overview";
import { RecentInvoicesTable } from "@/components/dashboard/recent-invoices-table";
import { siteConfig } from "@/config/site";
import type { Invoice, Organization, RevenuePoint } from "@/lib/data/types";
import { getInvoiceDisplayStatus } from "@/lib/invoice/status";
import { formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";

type PeriodKey = "month" | "30d" | "quarter" | "year" | "custom";

const PERIODS: { key: Exclude<PeriodKey, "custom">; label: string }[] = [
  { key: "month", label: "Ce mois" },
  { key: "30d", label: "30 jours" },
  { key: "quarter", label: "Ce trimestre" },
  { key: "year", label: "Cette année" },
];

const MONTHS_FR = [
  { num: "01", short: "Janv.", full: "Janvier" },
  { num: "02", short: "Févr.", full: "Février" },
  { num: "03", short: "Mars", full: "Mars" },
  { num: "04", short: "Avr.", full: "Avril" },
  { num: "05", short: "Mai", full: "Mai" },
  { num: "06", short: "Juin", full: "Juin" },
  { num: "07", short: "Juil.", full: "Juillet" },
  { num: "08", short: "Août", full: "Août" },
  { num: "09", short: "Sept.", full: "Septembre" },
  { num: "10", short: "Oct.", full: "Octobre" },
  { num: "11", short: "Nov.", full: "Novembre" },
  { num: "12", short: "Déc.", full: "Décembre" },
];

const WEEKDAYS_FR = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];

interface DashboardViewProps {
  organization: Organization;
  invoices: Invoice[];
  monthlyData: RevenuePoint[];
  todayIso: string;
}

export function DashboardView({
  organization,
  invoices,
  monthlyData,
  todayIso,
}: DashboardViewProps) {
  const router = useRouter();
  const currentYear = Number(todayIso.slice(0, 4)) || 2026;
  const currentMonthPrefix = todayIso.slice(0, 7);

  const [period, setPeriod] = useState<PeriodKey>("year");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarYear, setCalendarYear] = useState<number>(currentYear);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([
    currentMonthPrefix,
  ]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [focusedMonth, setFocusedMonth] = useState<string>(currentMonthPrefix);
  const [popoverPos, setPopoverPos] = useState<{
    top: number;
    left: number;
    isMobile: boolean;
  } | null>(null);

  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePopoverPosition = useCallback(() => {
    const vw = window.innerWidth;
    const isMobile = vw < 640;
    if (isMobile) {
      setPopoverPos({ top: 0, left: 0, isMobile: true });
      return;
    }
    const rect = triggerBtnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 352;
    const margin = 12;
    const rawLeft = rect.left;
    const clampedLeft = Math.min(
      Math.max(margin, rawLeft),
      vw - width - margin
    );
    const maxTop = Math.max(margin, window.innerHeight - 480);
    const clampedTop = Math.min(rect.bottom + 8, maxTop);
    setPopoverPos({ top: clampedTop, left: clampedLeft, isMobile: false });
  }, []);

  useEffect(() => {
    if (!calendarOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updatePopoverPosition();

    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        triggerBtnRef.current?.contains(target)
      ) {
        return;
      }
      setCalendarOpen(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setCalendarOpen(false);
    }

    const isDesktopViewport = window.innerWidth >= 640;
    window.addEventListener("resize", updatePopoverPosition);
    if (isDesktopViewport) {
      window.addEventListener("scroll", updatePopoverPosition, true);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", updatePopoverPosition);
      if (isDesktopViewport) {
        window.removeEventListener("scroll", updatePopoverPosition, true);
      }
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [calendarOpen, updatePopoverPosition]);

  const invoiceCountByMonth = useMemo(() => {
    const map = new Map<string, number>();
    for (const inv of invoices) {
      const ym = inv.issueDate.slice(0, 7);
      map.set(ym, (map.get(ym) ?? 0) + 1);
    }
    return map;
  }, [invoices]);

  const scopedInvoices = useMemo(() => {
    if (period === "custom") {
      if (selectedDate) {
        return invoices.filter((inv) => inv.issueDate === selectedDate);
      }
      if (selectedMonths.length === 0) return invoices;
      const set = new Set(selectedMonths);
      return invoices.filter((inv) => set.has(inv.issueDate.slice(0, 7)));
    }

    if (period === "month") {
      return invoices.filter((inv) =>
        inv.issueDate.startsWith(currentMonthPrefix)
      );
    }

    if (period === "30d") {
      const refDate = new Date(`${todayIso}T00:00:00Z`);
      const minDate = new Date(refDate);
      minDate.setUTCDate(minDate.getUTCDate() - 30);
      const minIso = minDate.toISOString().slice(0, 10);
      return invoices.filter(
        (inv) => inv.issueDate >= minIso && inv.issueDate <= todayIso
      );
    }

    if (period === "quarter") {
      const monthNum = Number(todayIso.slice(5, 7));
      const quarterStartMonth = Math.floor((monthNum - 1) / 3) * 3 + 1;
      const validPrefixes = [0, 1, 2].map(
        (offset) =>
          `${currentYear}-${String(quarterStartMonth + offset).padStart(2, "0")}`
      );
      return invoices.filter((inv) =>
        validPrefixes.includes(inv.issueDate.slice(0, 7))
      );
    }

    return invoices.filter((inv) =>
      inv.issueDate.startsWith(`${currentYear}-`)
    );
  }, [
    period,
    selectedMonths,
    selectedDate,
    invoices,
    currentMonthPrefix,
    todayIso,
    currentYear,
  ]);

  function toggleCalendarMonth(ym: string) {
    setPeriod("custom");
    setSelectedDate(null);
    setFocusedMonth(ym);
    setSelectedMonths((prev) => {
      if (prev.includes(ym)) {
        return prev.length === 1 ? prev : prev.filter((m) => m !== ym);
      }
      return [...prev, ym].sort();
    });
  }

  function selectSingleMonth(ym: string) {
    setPeriod("custom");
    setSelectedDate(null);
    setFocusedMonth(ym);
    setSelectedMonths([ym]);
  }

  function toggleCalendarDay(day: number) {
    const iso = `${focusedMonth}-${String(day).padStart(2, "0")}`;
    setPeriod("custom");
    setSelectedMonths([focusedMonth]);
    setSelectedDate((prev) => (prev === iso ? null : iso));
  }

  const customMonthsLabel = useMemo(() => {
    if (selectedDate) {
      const [y, m, d] = selectedDate.split("-");
      const found = MONTHS_FR.find((item) => item.num === m);
      return `${Number(d)} ${found?.short ?? m} ${y}`;
    }
    if (selectedMonths.length === 0) return "Calendrier";
    if (selectedMonths.length === 1) {
      const [y, m] = selectedMonths[0].split("-");
      const found = MONTHS_FR.find((item) => item.num === m);
      return `${found?.short ?? m} ${y}`;
    }
    return `${selectedMonths.length} mois choisis`;
  }, [selectedMonths, selectedDate]);

  const activePeriodLabel = useMemo(() => {
    if (period === "custom") return customMonthsLabel;
    if (period === "month") {
      const m = MONTHS_FR.find((item) => item.num === todayIso.slice(5, 7));
      return `Ce mois (${m?.short ?? ""} ${currentYear})`;
    }
    if (period === "30d") return "30 derniers jours";
    if (period === "quarter") {
      const q = Math.floor((Number(todayIso.slice(5, 7)) - 1) / 3) + 1;
      return `Ce trimestre (T${q} ${currentYear})`;
    }
    return `Cette année (${currentYear})`;
  }, [period, customMonthsLabel, todayIso, currentYear]);

  const periodAnimationKey =
    period === "custom"
      ? `custom-${selectedDate ?? selectedMonths.join(",")}`
      : period;

  const focusedMonthDays = useMemo(() => {
    const [yStr, mStr] = focusedMonth.split("-");
    const year = Number(yStr);
    const monthIndex = Number(mStr) - 1;
    const firstDay = new Date(Date.UTC(year, monthIndex, 1));
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

    const invoiceDays = new Map<number, number>();
    for (const inv of invoices) {
      if (inv.issueDate.startsWith(focusedMonth)) {
        const d = Number(inv.issueDate.slice(8, 10));
        invoiceDays.set(d, (invoiceDays.get(d) ?? 0) + 1);
      }
    }

    const cells: Array<{ day: number | null; count: number }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, count: 0 });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, count: invoiceDays.get(d) ?? 0 });
    }
    return {
      monthLabel: `${MONTHS_FR[monthIndex]?.full ?? mStr} ${year}`,
      cells,
    };
  }, [focusedMonth, invoices]);

  const active = scopedInvoices.filter((i) => i.status !== "cancelled");
  const issued = active.filter((i) => i.status !== "draft");

  const totalCount = scopedInvoices.length;
  const draftCount = scopedInvoices.filter((i) => i.status === "draft").length;
  const billedAmount = issued.reduce((sum, i) => sum + i.total, 0);
  const paidAmount = issued.reduce((sum, i) => sum + i.amountPaid, 0);
  const pendingAmount = issued.reduce(
    (sum, i) => sum + Math.max(0, i.total - i.amountPaid),
    0
  );

  let overdueCount = 0;
  let overdueAmount = 0;
  for (const inv of issued) {
    if (
      getInvoiceDisplayStatus({
        status: inv.status,
        dueDate: inv.dueDate,
        timezone: organization.timezone,
        todayIso,
      }) === "overdue"
    ) {
      overdueCount += 1;
      overdueAmount += Math.max(0, inv.total - inv.amountPaid);
    }
  }

  const calendarDialogContent = (
    <div
      ref={popoverRef}
      role="dialog"
      aria-modal={popoverPos?.isMobile ? "true" : undefined}
      aria-label="Sélecteur de calendrier"
      style={
        popoverPos && !popoverPos.isMobile
          ? {
              position: "fixed",
              top: popoverPos.top,
              left: popoverPos.left,
              width: 352,
            }
          : undefined
      }
      className={cn(
        "animate-pop-in z-[100] rounded-2xl border border-border bg-surface p-4 shadow-2xl",
        popoverPos?.isMobile
          ? "w-full max-w-[360px] max-h-[85vh] overflow-y-auto"
          : "max-h-[82vh] overflow-y-auto"
      )}
    >
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <p className="text-xs font-bold text-foreground">
            Calendrier des périodes
          </p>
          <p className="text-[11px] text-muted">
            Sélectionnez un ou plusieurs mois
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCalendarOpen(false)}
          aria-label="Fermer le calendrier"
          className="rounded-lg p-1 text-muted hover:bg-surface-subtle hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCalendarYear((y) => y - 1)}
          aria-label="Année précédente"
          className="rounded-lg border border-border p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground active:scale-95"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-bold text-foreground tabular-nums">
          {calendarYear}
        </span>
        <button
          type="button"
          onClick={() => setCalendarYear((y) => y + 1)}
          aria-label="Année suivante"
          className="rounded-lg border border-border p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground active:scale-95"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {MONTHS_FR.map((m) => {
          const ym = `${calendarYear}-${m.num}`;
          const isSelected =
            period === "custom" && selectedMonths.includes(ym);
          const count = invoiceCountByMonth.get(ym) ?? 0;

          return (
            <button
              key={ym}
              type="button"
              onClick={() => toggleCalendarMonth(ym)}
              onDoubleClick={() => selectSingleMonth(ym)}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-xl border py-2 text-xs font-medium transition-all duration-150 active:scale-95",
                isSelected
                  ? "scale-[1.02] border-primary bg-primary text-white font-semibold shadow-xs"
                  : "border-border/70 bg-surface-subtle/50 text-foreground hover:border-primary/40 hover:bg-primary-soft/40"
              )}
            >
              <span>{m.short}</span>
              <span
                className={cn(
                  "mt-0.5 text-[9.5px] tabular-nums",
                  isSelected
                    ? "text-white/85"
                    : count > 0
                      ? "font-semibold text-primary"
                      : "text-muted-light"
                )}
              >
                {count > 0 ? `${count} fact.` : "—"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 rounded-xl border border-border/80 bg-surface-subtle/40 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-foreground">
            {focusedMonthDays.monthLabel}
          </span>
          {selectedDate ? (
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="cursor-pointer font-semibold text-primary hover:underline"
            >
              Tout le mois
            </button>
          ) : (
            <span className="text-muted">Cliquez sur une date</span>
          )}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-muted-light">
          {WEEKDAYS_FR.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1 text-center text-[11px]">
          {focusedMonthDays.cells.map((cell, idx) => {
            if (cell.day === null) {
              return <span key={`empty-${idx}`} />;
            }
            const iso = `${focusedMonth}-${String(cell.day).padStart(2, "0")}`;
            const isSelectedDay = period === "custom" && selectedDate === iso;
            const isToday = iso === todayIso;
            return (
              <button
                key={cell.day}
                type="button"
                onClick={() => toggleCalendarDay(cell.day!)}
                aria-pressed={isSelectedDay}
                title={
                  cell.count > 0
                    ? `${cell.count} facture(s) le ${cell.day} — cliquer pour filtrer`
                    : `Filtrer sur le ${cell.day}`
                }
                className={cn(
                  "relative flex h-7 cursor-pointer flex-col items-center justify-center rounded-lg tabular-nums transition-all duration-150 active:scale-90",
                  isSelectedDay
                    ? "bg-primary font-bold text-white shadow-xs ring-2 ring-primary/30"
                    : cell.count > 0
                      ? "bg-primary-soft font-bold text-primary ring-1 ring-primary/30 hover:bg-primary hover:text-white"
                      : isToday
                        ? "border border-primary/50 font-semibold text-foreground hover:bg-primary-soft/60"
                        : "text-foreground/80 hover:bg-surface hover:text-foreground"
                )}
              >
                <span>{cell.day}</span>
                {cell.count > 0 && !isSelectedDay && (
                  <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
        <div className="tabular-nums">
          <p className="font-semibold text-foreground">
            {totalCount} facture{totalCount > 1 ? "s" : ""} ·{" "}
            {formatFCFA(billedAmount)}
          </p>
          <p className="text-[10.5px] text-muted">
            Encaissé : {formatFCFA(paidAmount)}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const curYm = `${calendarYear}-${todayIso.slice(5, 7)}`;
              setPeriod("custom");
              setSelectedDate(null);
              setSelectedMonths([curYm]);
              setFocusedMonth(curYm);
            }}
            title="Réinitialiser sur le mois courant"
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[11px] font-medium text-muted hover:bg-surface-subtle hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Actuel</span>
          </button>
          <button
            type="button"
            onClick={() => setCalendarOpen(false)}
            className="rounded-lg bg-primary px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-primary-hover"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 [overflow-anchor:none]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Breadcrumbs
            items={[
              { label: siteConfig.name, href: "/tableau-de-bord" },
              { label: "Tableau de bord" },
            ]}
          />

          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Tableau de bord
          </h1>
          <p className="mt-0.5 text-[13.5px] text-muted">
            {organization.name} · Suivi de vos factures et encaissements en{" "}
            {organization.currency === "XAF" ? "FCFA (XAF)" : "FCFA (XOF)"}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          {/* Barre de périodes + bouton Calendrier */}
          <div className="w-full rounded-2xl border border-border bg-surface p-1.5 shadow-xs transition-all duration-200 hover:border-border-strong sm:inline-flex sm:w-auto sm:items-center sm:p-1">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-0">
              <button
                ref={triggerBtnRef}
                type="button"
                onClick={() => setCalendarOpen((o) => !o)}
                aria-expanded={calendarOpen}
                aria-label="Choisir des mois dans le calendrier"
                title="Filtrer par mois via le calendrier"
                className={cn(
                  "group flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 sm:w-auto sm:px-2.5 sm:py-1.5",
                  period === "custom" || calendarOpen
                    ? "bg-primary text-white shadow-xs"
                    : "bg-surface-subtle text-foreground hover:bg-primary-soft hover:text-primary sm:bg-transparent sm:text-muted"
                )}
              >
                <Calendar className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
                <span className="sm:hidden">
                  {period === "custom"
                    ? `Calendrier : ${customMonthsLabel}`
                    : "Choisir dans le calendrier"}
                </span>
                {period === "custom" && (
                  <span className="hidden max-w-[115px] truncate sm:inline">
                    {customMonthsLabel}
                  </span>
                )}
              </button>

              <span
                aria-hidden="true"
                className="mx-1 hidden h-4 w-px bg-border sm:block"
              />

              <div className="grid grid-cols-2 gap-1 sm:flex sm:items-center sm:gap-0.5">
                {PERIODS.map((p) => {
                  const active = period === p.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => {
                        setPeriod(p.key);
                        setCalendarOpen(false);
                      }}
                      className={cn(
                        "touch-manipulation rounded-xl px-2.5 py-2 text-center text-xs font-medium transition-colors duration-150 sm:py-1.5 sm:transition-all",
                        active
                          ? "bg-primary-soft text-primary font-semibold shadow-2xs sm:scale-[1.03] dark:bg-primary/20 dark:text-blue-300"
                          : "text-muted hover:bg-surface-subtle hover:text-foreground"
                      )}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <Link
            href="/factures/nouvelle"
            prefetch={false}
            onMouseEnter={() => router.prefetch("/factures/nouvelle")}
            onTouchStart={() => router.prefetch("/factures/nouvelle")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Nouvelle facture</span>
          </Link>
        </div>
      </div>

      {/* Portal vers document.body : le calendrier passe TOUJOURS au premier plan et ne déborde jamais */}
      {calendarOpen &&
        popoverPos &&
        typeof document !== "undefined" &&
        createPortal(
          popoverPos.isMobile ? (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-3 backdrop-blur-[2px]"
              onClick={(e) => {
                if (e.target === e.currentTarget) setCalendarOpen(false);
              }}
            >
              {calendarDialogContent}
            </div>
          ) : (
            calendarDialogContent
          ),
          document.body
        )}

      <DashboardStatCards
        totalCount={totalCount}
        draftCount={draftCount}
        issuedCount={issued.length}
        billedAmount={billedAmount}
        paidAmount={paidAmount}
        pendingAmount={pendingAmount}
        overdueCount={overdueCount}
        overdueAmount={overdueAmount}
        periodBadgeLabel={activePeriodLabel}
        animationKey={periodAnimationKey}
      />

      <RevenueOverview
        monthlyData={monthlyData}
        allInvoices={invoices}
        invoices={scopedInvoices}
        timezone={organization.timezone}
        todayIso={todayIso}
        periodKey={periodAnimationKey}
      />

      <RecentInvoicesTable
        invoices={scopedInvoices}
        timezone={organization.timezone}
        todayIso={todayIso}
        activePeriodLabel={activePeriodLabel}
        periodKey={periodAnimationKey}
      />
    </div>
  );
}
