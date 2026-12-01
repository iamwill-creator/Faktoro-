import type { InvoiceStoredStatus } from "@/lib/invoice/status";
import { getInvoiceDisplayStatus } from "@/lib/invoice/status";

export interface MockInvoiceSummary {
  id: string;
  number: string | null;
  clientName: string;
  clientCity: string;
  clientInitials: string;
  clientAvatarColor: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: InvoiceStoredStatus;
  subtotal: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  paymentMethodLabel?: string;
}

export interface RevenuePoint {
  label: string;
  fullLabel: string;
  billed: number;
  paid: number;
}

// Conservé pour compatibilité de typage
export type MonthlyRevenuePoint = RevenuePoint;

export type RevenueGranularity = "monthly" | "quarterly" | "yearly";

export const MOCK_ORGANIZATION = {
  name: "Atelier Bénin Digital",
  countryCode: "BJ" as const,
  timezone: "Africa/Porto-Novo",
  currency: "XOF" as const,
  ownerName: "Koffi Mensah",
  ownerEmail: "koffi@atelierbenin.bj",
  ownerInitials: "KM",
};

export const MOCK_TODAY_ISO = "2026-11-27";

export const MOCK_MONTHLY_REVENUE: RevenuePoint[] = [
  { label: "Juin", fullLabel: "Juin 2026", billed: 1_850_000, paid: 1_850_000 },
  { label: "Juil.", fullLabel: "Juillet 2026", billed: 2_320_000, paid: 2_100_000 },
  { label: "Août", fullLabel: "Août 2026", billed: 1_640_000, paid: 1_640_000 },
  { label: "Sept.", fullLabel: "Septembre 2026", billed: 2_980_000, paid: 2_650_000 },
  { label: "Oct.", fullLabel: "Octobre 2026", billed: 3_894_000, paid: 2_860_000 },
  { label: "Nov.", fullLabel: "Novembre 2026", billed: 4_543_000, paid: 2_942_000 },
];

export const MOCK_QUARTERLY_REVENUE: RevenuePoint[] = [
  { label: "T1 2026", fullLabel: "1er trimestre 2026 (Janv. – Mars)", billed: 4_120_000, paid: 3_950_000 },
  { label: "T2 2026", fullLabel: "2e trimestre 2026 (Avr. – Juin)", billed: 5_480_000, paid: 5_190_000 },
  { label: "T3 2026", fullLabel: "3e trimestre 2026 (Juil. – Sept.)", billed: 6_940_000, paid: 6_390_000 },
  { label: "T4 2026", fullLabel: "4e trimestre 2026 (Oct. – Déc.)", billed: 8_437_000, paid: 5_802_000 },
];

export const MOCK_YEARLY_REVENUE: RevenuePoint[] = [
  { label: "2024", fullLabel: "Exercice 2024", billed: 14_200_000, paid: 13_850_000 },
  { label: "2025", fullLabel: "Exercice 2025", billed: 19_650_000, paid: 18_900_000 },
  { label: "2026", fullLabel: "Exercice 2026 (en cours)", billed: 24_977_000, paid: 21_332_000 },
];

export const REVENUE_SERIES_BY_GRANULARITY: Record<
  RevenueGranularity,
  {
    title: string;
    subtitle: string;
    points: RevenuePoint[];
  }
> = {
  monthly: {
    title: "Chiffre d'affaires mensuel",
    subtitle: "Comparaison mensuelle entre montants facturés et encaissements réels (FCFA)",
    points: MOCK_MONTHLY_REVENUE,
  },
  quarterly: {
    title: "Chiffre d'affaires trimestriel",
    subtitle: "Évolution par trimestre des montants facturés et encaissés en 2026 (FCFA)",
    points: MOCK_QUARTERLY_REVENUE,
  },
  yearly: {
    title: "Chiffre d'affaires annuel",
    subtitle: "Progression annuelle du chiffre d'affaires facturé et encaissé (FCFA)",
    points: MOCK_YEARLY_REVENUE,
  },
};

export function computeDashboardStats(invoices: MockInvoiceSummary[]) {
  const activeInvoices = invoices.filter((inv) => inv.status !== "cancelled");
  const issuedInvoices = activeInvoices.filter((inv) => inv.status !== "draft");

  const totalCount = invoices.length;
  const draftCount = invoices.filter((inv) => inv.status === "draft").length;

  const billedAmount = issuedInvoices.reduce((acc, inv) => acc + inv.total, 0);
  const paidAmount = issuedInvoices.reduce(
    (acc, inv) => acc + inv.amountPaid,
    0
  );
  const pendingAmount = issuedInvoices.reduce(
    (acc, inv) => acc + Math.max(0, inv.total - inv.amountPaid),
    0
  );

  let overdueCount = 0;
  let overdueAmount = 0;
  for (const inv of issuedInvoices) {
    const displayStatus = getInvoiceDisplayStatus({
      status: inv.status,
      dueDate: inv.dueDate,
      timezone: MOCK_ORGANIZATION.timezone,
      todayIso: MOCK_TODAY_ISO,
    });
    if (displayStatus === "overdue") {
      overdueCount += 1;
      overdueAmount += Math.max(0, inv.total - inv.amountPaid);
    }
  }

  return {
    totalCount,
    draftCount,
    issuedCount: issuedInvoices.length,
    billedAmount,
    paidAmount,
    pendingAmount,
    overdueCount,
    overdueAmount,
  };
}
