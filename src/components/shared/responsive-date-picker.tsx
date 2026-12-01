"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatDateFR } from "@/lib/money";
import { cn } from "@/lib/utils";

const MONTHS_FULL_FR = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const WEEKDAYS_FR = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];

interface ResponsiveDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  title?: string;
  ariaLabel?: string;
}

/**
 * Sélecteur de date français (jj/mm/aaaa) avec calendrier portail 100 % responsive :
 * - Mobile (< 640px) : modale centrée avec voile, aucun décalage ni débordement
 * - Desktop (>= 640px) : popover borné dans la fenêtre
 */
export function ResponsiveDatePicker({
  value,
  onChange,
  title = "Choisir une date",
  ariaLabel,
}: ResponsiveDatePickerProps) {
  const [open, setOpen] = useState(false);

  const parsedYear = Number(value?.slice(0, 4)) || 2026;
  const parsedMonth = (Number(value?.slice(5, 7)) || 1) - 1;

  const [viewYear, setViewYear] = useState(parsedYear);
  const [viewMonth, setViewMonth] = useState(parsedMonth);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    isMobile: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    const vw = window.innerWidth;
    if (vw < 640) {
      setPos({ top: 0, left: 0, isMobile: true });
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 304;
    const margin = 12;
    const clampedLeft = Math.min(
      Math.max(margin, rect.left),
      vw - width - margin
    );
    const estHeight = 330;
    const fitsBelow = rect.bottom + 8 + estHeight < window.innerHeight - margin;
    const top = fitsBelow
      ? rect.bottom + 6
      : Math.max(margin, rect.top - estHeight - 6);

    setPos({ top, left: clampedLeft, isMobile: false });
  }, []);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setViewYear(parsedYear);
    setViewMonth(parsedMonth);
    updatePosition();

    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open, parsedYear, parsedMonth, updatePosition]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(
      Date.UTC(viewYear, viewMonth + 1, 0)
    ).getUTCDate();

    const cells: Array<number | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function selectDay(day: number) {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    onChange(iso);
    setOpen(false);
  }

  function selectToday() {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    onChange(iso);
    setOpen(false);
  }

  const calendarCard = (
    <div
      ref={popoverRef}
      role="dialog"
      aria-modal={pos?.isMobile ? "true" : undefined}
      aria-label={ariaLabel ?? title}
      style={
        pos && !pos.isMobile
          ? { position: "fixed", top: pos.top, left: pos.left, width: 304 }
          : undefined
      }
      className={cn(
        "animate-pop-in z-[120] rounded-2xl border border-border bg-surface p-4 shadow-2xl",
        pos?.isMobile ? "w-full max-w-[340px]" : ""
      )}
    >
      <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
        <span className="text-xs font-bold text-foreground">{title}</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Fermer le calendrier"
          className="rounded-lg p-1 text-muted hover:bg-surface-subtle hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Mois précédent"
          className="rounded-lg border border-border p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground active:scale-95"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-bold text-foreground">
          {MONTHS_FULL_FR[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Mois suivant"
          className="rounded-lg border border-border p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground active:scale-95"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted-light">
        {WEEKDAYS_FR.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="mt-1.5 grid grid-cols-7 gap-1 text-center text-xs">
        {calendarCells.map((day, idx) => {
          if (day === null) return <span key={`e-${idx}`} />;
          const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isSelected = iso === value;
          return (
            <button
              key={day}
              type="button"
              onClick={() => selectDay(day)}
              className={cn(
                "flex h-8 w-full items-center justify-center rounded-lg font-medium tabular-nums transition-all duration-150 active:scale-90",
                isSelected
                  ? "bg-primary font-bold text-white shadow-xs"
                  : "text-foreground hover:bg-primary-soft hover:text-primary"
              )}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs">
        <button
          type="button"
          onClick={selectToday}
          className="rounded-lg px-2 py-1 font-semibold text-primary hover:bg-primary-soft"
        >
          Aujourd&apos;hui
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-border px-2.5 py-1 font-medium text-muted hover:bg-surface-subtle hover:text-foreground"
        >
          Fermer
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-w-0 w-full">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-label={ariaLabel ?? title}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full min-w-0 items-center justify-between gap-2 bg-transparent text-left text-sm font-medium text-foreground tabular-nums focus:outline-none"
      >
        <span className="truncate">
          {value ? formatDateFR(value) : "jj/mm/aaaa"}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-light transition-transform duration-200",
            open && "rotate-180 text-primary"
          )}
        />
      </button>

      {open &&
        pos &&
        typeof document !== "undefined" &&
        createPortal(
          pos.isMobile ? (
            <div
              className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-3 backdrop-blur-[2px]"
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpen(false);
              }}
            >
              {calendarCard}
            </div>
          ) : (
            calendarCard
          ),
          document.body
        )}
    </div>
  );
}
