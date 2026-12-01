export type InvoiceStoredStatus =
  | "draft"
  | "sent"
  | "partial"
  | "paid"
  | "cancelled";

export type InvoiceDisplayStatus =
  | "draft"
  | "sent"
  | "partial"
  | "paid"
  | "overdue"
  | "cancelled";

/**
 * Retourne la date du jour au format YYYY-MM-DD dans le fuseau horaire de l'entreprise.
 */
export function getTodayIsoInTimezone(
  timezone = "Africa/Porto-Novo",
  now: Date = new Date()
): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Calcule automatiquement le statut affiché d'une facture.
 * Le statut "overdue" (en retard) n'est jamais saisi manuellement :
 * il est dérivé si une facture envoyée ou partiellement payée a dépassé sa date d'échéance.
 */
export function getInvoiceDisplayStatus(params: {
  status: InvoiceStoredStatus;
  dueDate: string;
  timezone?: string;
  todayIso?: string;
}): InvoiceDisplayStatus {
  const { status, dueDate, timezone = "Africa/Porto-Novo", todayIso } = params;
  if (status === "sent" || status === "partial") {
    const today = todayIso ?? getTodayIsoInTimezone(timezone);
    if (dueDate.slice(0, 10) < today) {
      return "overdue";
    }
  }
  return status;
}

export interface StatusMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
}

/**
 * Couleurs conformes au cahier des charges :
 * - gris pour brouillon
 * - orange pour envoyée
 * - bleu pour partiellement payée
 * - vert pour payée
 * - rouge pour en retard
 * - gris foncé pour annulée
 */
export const INVOICE_STATUS_META: Record<InvoiceDisplayStatus, StatusMeta> = {
  draft: {
    label: "Brouillon",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700",
    dotClass: "bg-slate-400",
  },
  sent: {
    label: "Envoyée",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
    dotClass: "bg-amber-500",
  },
  partial: {
    label: "Partiellement payée",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60",
    dotClass: "bg-blue-500",
  },
  paid: {
    label: "Payée",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
    dotClass: "bg-emerald-500",
  },
  overdue: {
    label: "En retard",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60",
    dotClass: "bg-red-500",
  },
  cancelled: {
    label: "Annulée",
    badgeClass:
      "bg-zinc-800 text-zinc-100 border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-700",
    dotClass: "bg-zinc-400",
  },
};
