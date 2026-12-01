"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  Download,
  FileDown,
  ImageDown,
  Loader2,
  Printer,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  downloadInvoiceAsPdf,
  downloadInvoiceAsPng,
} from "@/lib/invoice/download";

interface InvoiceDownloadMenuProps {
  targetRef: React.RefObject<HTMLElement | null>;
  fileBaseName: string;
  variant?: "default" | "primary";
}

export function InvoiceDownloadMenu({
  targetRef,
  fileBaseName,
  variant = "default",
}: InvoiceDownloadMenuProps) {
  const [open, setOpen] = useState(false);
  const [busyMode, setBusyMode] = useState<"pdf" | "png" | null>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    isMobile: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  function computePosition() {
    const isMobile = window.innerWidth < 640;
    if (isMobile) {
      setCoords({ top: 0, left: 0, isMobile: true });
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const menuWidth = 280;
    const margin = 12;
    const left = Math.min(
      Math.max(margin, rect.right - menuWidth),
      window.innerWidth - menuWidth - margin
    );
    const top = Math.min(rect.bottom + 8, window.innerHeight - 240);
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

  async function handleExportPdf() {
    const el = targetRef.current;
    if (!el) {
      toast.error("Aperçu de la facture introuvable.");
      return;
    }
    setOpen(false);
    setBusyMode("pdf");
    try {
      await downloadInvoiceAsPdf(el, fileBaseName);
      toast.success("Facture téléchargée au format PDF.");
    } catch {
      toast.error(
        "Impossible de générer le PDF. Essayez l'option Imprimer."
      );
    } finally {
      setBusyMode(null);
    }
  }

  async function handleExportPng() {
    const el = targetRef.current;
    if (!el) {
      toast.error("Aperçu de la facture introuvable.");
      return;
    }
    setOpen(false);
    setBusyMode("png");
    try {
      const res = await downloadInvoiceAsPng(el, fileBaseName);
      if (res.mode === "shared") {
        toast.success(
          "Facture prête : choisissez « Enregistrer l'image » pour votre galerie."
        );
      } else if (res.mode === "downloaded") {
        toast.success("Image PNG de la facture téléchargée.");
      }
    } catch {
      toast.error("Impossible de générer l'image de la facture.");
    } finally {
      setBusyMode(null);
    }
  }

  function handlePrint() {
    setOpen(false);
    window.print();
  }

  const isBusy = busyMode !== null;

  const buttonClasses =
    variant === "primary"
      ? "inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover active:scale-[0.98] disabled:opacity-60"
      : "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface-subtle active:scale-[0.98] disabled:opacity-60";

  const menuContent = (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2.5 pb-1.5 pt-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Télécharger la facture
        </span>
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

      <button
        type="button"
        onClick={handleExportPdf}
        className="group flex w-full cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-surface-subtle"
      >
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
          <FileDown className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-foreground">
            Télécharger en PDF (A4)
          </span>
          <span className="block text-[11px] text-muted">
            Document officiel prêt à archiver sur PC ou mobile
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={handleExportPng}
        className="group flex w-full cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-surface-subtle"
      >
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition-transform duration-200 group-hover:scale-105 dark:bg-emerald-950/50 dark:text-emerald-400">
          <ImageDown className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-foreground">
            Enregistrer en image (PNG)
          </span>
          <span className="block text-[11px] text-muted">
            Directement dans la galerie mobile ou sur votre poste
          </span>
        </span>
      </button>

      <div className="my-1 border-t border-border/70" />

      <button
        type="button"
        onClick={handlePrint}
        className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-surface-subtle"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-muted transition-colors group-hover:text-foreground">
          <Printer className="h-3.5 w-3.5" />
        </span>
        <span className="text-xs font-medium text-foreground">
          Imprimer la facture
        </span>
      </button>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={isBusy}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            computePosition();
            setOpen(true);
          } else {
            setOpen(false);
          }
        }}
        className={buttonClasses}
      >
        {isBusy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        <span>
          {busyMode === "pdf"
            ? "Génération PDF..."
            : busyMode === "png"
              ? "Création image..."
              : "Télécharger"}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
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
                role="menu"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-2xl border border-border bg-surface p-3 shadow-2xl animate-scale-in"
              >
                {menuContent}
              </div>
            </div>
          ) : (
            <div
              ref={menuRef}
              role="menu"
              style={{ top: coords.top, left: coords.left }}
              className="fixed z-[120] w-[280px] rounded-2xl border border-border bg-surface p-2 shadow-xl animate-scale-in"
            >
              {menuContent}
            </div>
          ),
          document.body
        )}
    </>
  );
}
