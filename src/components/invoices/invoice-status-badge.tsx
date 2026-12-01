import {
  INVOICE_STATUS_META,
  type InvoiceDisplayStatus,
} from "@/lib/invoice/status";
import { cn } from "@/lib/utils";

interface InvoiceStatusBadgeProps {
  status: InvoiceDisplayStatus;
  className?: string;
}

export function InvoiceStatusBadge({
  status,
  className,
}: InvoiceStatusBadgeProps) {
  const meta = INVOICE_STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        meta.badgeClass,
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full shrink-0", meta.dotClass)}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}
