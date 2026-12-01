"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface ResponsiveSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  title?: string;
  className?: string;
  triggerClassName?: string;
  ariaLabel?: string;
}

/**
 * Menu déroulant 100 % responsive (portail dans document.body) :
 * - Mobile (< 640px) : feuille centrée avec voile, aucun débordement ni décalage
 * - Desktop (>= 640px) : menu déroulant animé borné dans la fenêtre
 */
export function ResponsiveSelect({
  value,
  onChange,
  options,
  placeholder = "Sélectionner...",
  title = "Choisir une option",
  className,
  triggerClassName,
  ariaLabel,
}: ResponsiveSelectProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    width: number;
    isMobile: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  const updatePosition = useCallback(() => {
    const vw = window.innerWidth;
    if (vw < 640) {
      setPos({ top: 0, left: 0, width: vw, isMobile: true });
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.max(rect.width, 240);
    const margin = 12;
    const clampedLeft = Math.min(
      Math.max(margin, rect.left),
      vw - width - margin
    );
    const estHeight = Math.min(320, options.length * 44 + 20);
    const fitsBelow = rect.bottom + 8 + estHeight < window.innerHeight - margin;
    const top = fitsBelow
      ? rect.bottom + 6
      : Math.max(margin, rect.top - estHeight - 6);

    setPos({ top, left: clampedLeft, width, isMobile: false });
  }, [options.length]);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updatePosition();

    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        menuRef.current?.contains(target) ||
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
  }, [open, updatePosition]);

  const listContent = (
    <div
      ref={menuRef}
      role="listbox"
      aria-label={ariaLabel ?? title}
      style={
        pos && !pos.isMobile
          ? {
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: pos.width,
            }
          : undefined
      }
      className={cn(
        "animate-pop-in z-[120] overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl",
        pos?.isMobile
          ? "w-full max-w-[380px] max-h-[75vh] flex flex-col"
          : "max-h-72 overflow-y-auto p-1.5"
      )}
    >
      {pos?.isMobile && (
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-xs font-bold text-foreground">{title}</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fermer"
            className="rounded-lg p-1 text-muted hover:bg-surface-subtle hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className={cn(pos?.isMobile ? "overflow-y-auto p-2 space-y-1" : "space-y-0.5")}>
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition-all duration-150 active:scale-[0.98]",
                isSelected
                  ? "bg-primary-soft font-semibold text-primary"
                  : "font-medium text-foreground hover:bg-surface-subtle"
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate">{opt.label}</span>
                {opt.sublabel && (
                  <span className="block truncate text-[11px] font-normal text-muted">
                    {opt.sublabel}
                  </span>
                )}
              </span>
              {isSelected && (
                <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={cn("min-w-0 w-full", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full min-w-0 items-center justify-between gap-2 bg-transparent text-left text-sm font-medium text-foreground focus:outline-none",
          triggerClassName
        )}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate",
            !selected && "text-muted-light font-normal"
          )}
        >
          {selected ? selected.label : placeholder}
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
              {listContent}
            </div>
          ) : (
            listContent
          ),
          document.body
        )}
    </div>
  );
}
