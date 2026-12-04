"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FilterPillProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
  className?: string;
}

/**
 * Bouton de filtrage animé uniforme sur toutes les pages de Faktoro.
 */
export function FilterPill({
  active,
  onClick,
  children,
  count,
  className,
}: FilterPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex touch-manipulation items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ease-out sm:hover:-translate-y-0.5 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        active
          ? "sm:scale-[1.03] bg-primary text-white font-semibold shadow-[0_4px_12px_rgba(47,111,237,0.28)]"
          : "border border-transparent bg-surface-subtle/80 text-muted sm:hover:border-border sm:hover:bg-surface sm:hover:text-foreground",
        className
      )}
    >
      <span>{children}</span>
      {typeof count === "number" && (
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[10.5px] leading-none font-semibold tabular-nums transition-colors duration-200",
            active
              ? "bg-white/20 text-white"
              : "bg-surface text-muted ring-1 ring-border/70"
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
