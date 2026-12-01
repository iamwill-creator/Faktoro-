import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FloatingFieldProps {
  label: string;
  required?: boolean;
  icon?: ReactNode;
  error?: string;
  focused?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Champ avec label intégré dans la bordure et icône à gauche,
 * fidèle à la capture d'inspiration de création de facture.
 */
export function FloatingField({
  label,
  required,
  icon,
  error,
  focused,
  className,
  children,
}: FloatingFieldProps) {
  return (
    <div className={cn("space-y-1", className)}>
      <div
        className={cn(
          "relative rounded-xl border bg-surface px-3 pt-2.5 pb-2 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15",
          error
            ? "border-danger"
            : focused
              ? "border-primary ring-2 ring-primary/15"
              : "border-border hover:border-border-strong"
        )}
      >
        <span className="pointer-events-none absolute -top-2 left-2.5 bg-surface px-1.5 text-[11px] font-medium text-muted">
          {label}
          {required && <span className="ml-0.5 text-primary">*</span>}
        </span>

        <div className="flex items-center gap-2.5">
          {icon && (
            <span className="shrink-0 text-muted-light">{icon}</span>
          )}
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
      {error && <p className="px-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}
