"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Loader2, X } from "lucide-react";
import {
  INVOICE_STATUS_META,
  type InvoiceDisplayStatus,
} from "@/lib/invoice/status";

export type SelectableInvoiceStatus = "sent" | "partial" | "paid" | "cancelled";

interface InvoiceStatusMenuProps {
  currentDisplayStatus: InvoiceDisplayStatus;
  disabled?: boolean;
  isPending?: boolean;
  onSelectStatus: (status: SelectableInvoiceStatus) => void;
}

const STATUS_OPTIONS: {
  value: SelectableInvoiceStatus;
  label: string;
  description: string;
  dotClass: string;
}[] = [
  {
    value: "sent",
    label: "Envoyée",
    description: "En attente de règlement (solde intégral dû)",
    dotClass: "bg-amber-500",
  },
  {
    value: "partial",
    label: "Partiellement payée",
    description: "Saisir le montant partiel encaissé",
    dotClass: "bg-blue-500",
  },
  {
    value: "paid",
    label: "Payée",
    description: "Marquer intégralement encaissée",
    dotClass: "bg-emerald-500",
  },
  {
    value: "cancelled",
    label: "Annulée",
    description: "Archiver la facture avec un motif",
    dotClass: "bg-slate-400",
  },
];

export function InvoiceStatusMenu({
  currentDisplayStatus,
  disabled = false,
  isPending = false,
  onSelectStatus,
}: InvoiceStatusMenuProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    isMobile: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const meta = INVOICE_STATUS_META[currentDisplayStatus];

  function computePosition() {
    const isMobile = window.innerWidth < 640;
    if (isMobile) {
      setCoords({ top: 0, left: 0, isMobile: true });
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const menuWidth = 288;
    const margin = 12;
    const left = Math.min(
      Math.max(margin, rect.left),
      window.innerWidth - menuWidth - margin
    );
    const top = Math.min(rect.bottom + 8, window.innerHeight - 300);
    setCoords({ top, left, isMobile: false });
  }

  useEffect(() => {
    if (!open) return;
    const handleUpdate = () => computePosition();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("resize", handleUpdate);
    window.addEventListener("scroll", handleUpdate, true);
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("resize", handleUpdate);
      window.removeEventListener("scroll", handleUpdate, true);
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  function handleChoose(value: SelectableInvoiceStatus) {
    setOpen(false);
    onSelectStatus(value);
  }

  const menuBody = (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2 px-2.5 pb-1.5 pt-1">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Statut de la facture
          </p>
          <p className="text-[11px] text-muted/85">
            Synchronisé avec le tableau de bord
          </p>
        </div>
        {coords?.isMobile && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fermer"
            className="rounded-lg p-1 text-muted hover:bg-surface-subtle hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {STATUS_OPTIONS.map((opt) => {
        const isSelected =
          currentDisplayStatus === opt.value ||
          (currentDisplayStatus === "overdue" && opt.value === "sent");
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => handleChoose(opt.value)}
            className={`flex w-full cursor-pointer items-start justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
              isSelected
                ? "bg-primary-soft/70 text-foreground"
                : "hover:bg-surface-subtle"
            }`}
          >
            <span className="flex items-start gap-2.5">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${opt.dotClass}`}
              />
              <span>
                <span className="block text-xs font-semibold text-foreground">
                  {opt.label}
                </span>
                <span className="block text-[11px] text-muted">
                  {opt.description}
                </span>
              </span>
            </span>
            {isSelected && (
              <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" />
            )}
          </button>
        );
      })}

      {currentDisplayStatus === "overdue" && (
        <p className="mt-1 rounded-xl bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700 dark:bg-red-950/40 dark:text-red-300">
          Le statut « En retard » est calculé automatiquement selon la date
          d&apos;échéance.
        </p>
      )}
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled || isPending}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={
          disabled
            ? "Une facture annulée ne peut plus changer de statut"
            : "Cliquer pour changer le statut de la facture"
        }
        onClick={() => {
          if (!open) {
            computePosition();
            setOpen(true);
          } else {
            setOpen(false);
          }
        }}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ring-black/5 transition-all duration-200 dark:ring-white/10 ${meta.badgeClass} ${
          disabled
            ? "cursor-default opacity-85"
            : "cursor-pointer hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.97]"
        }`}
      >
        {isPending ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
        )}
        <span>{meta.label}</span>
        {!disabled && (
          <ChevronDown
            className={`h-3.5 w-3.5 opacity-75 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          coords.isMobile ? (
            <div
              className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px] animate-fade-in"
              onClick={() => setOpen(false)}
            >
              <div
                ref={menuRef}
                role="listbox"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-2xl border border-border bg-surface p-3 shadow-2xl animate-scale-in"
              >
                {menuBody}
              </div>
            </div>
          ) : (
            <div
              ref={menuRef}
              role="listbox"
              style={{ top: coords.top, left: coords.left }}
              className="fixed z-[120] w-[288px] rounded-2xl border border-border bg-surface p-2 shadow-xl animate-scale-in"
            >
              {menuBody}
            </div>
          ),
          document.body
        )}
    </>
  );
}
