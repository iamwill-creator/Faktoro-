import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getDashboardSummary } from "@/lib/data/supabase/repository";
import type { Invoice, RevenuePoint } from "@/lib/data/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

const MONTHS_FR = [
  { short: "Jan", full: "Janvier" },
  { short: "Fév", full: "Février" },
  { short: "Mar", full: "Mars" },
  { short: "Avr", full: "Avril" },
  { short: "Mai", full: "Mai" },
  { short: "Juin", full: "Juin" },
  { short: "Juil", full: "Juillet" },
  { short: "Août", full: "Août" },
  { short: "Sep", full: "Septembre" },
  { short: "Oct", full: "Octobre" },
  { short: "Nov", full: "Novembre" },
  { short: "Déc", full: "Décembre" },
];

function buildMonthlyRevenueSeries(
  invoices: Invoice[],
  todayIso: string
): RevenuePoint[] {
  const year = Number(todayIso.slice(0, 4)) || new Date().getFullYear();
  const points: RevenuePoint[] = MONTHS_FR.map((m) => ({
    label: m.short,
    fullLabel: `${m.full} ${year}`,
    billed: 0,
    paid: 0,
  }));

  for (const inv of invoices) {
    if (inv.status === "draft" || inv.status === "cancelled") continue;
    const invYear = Number(inv.issueDate.slice(0, 4));
    const invMonth = Number(inv.issueDate.slice(5, 7));
    if (invYear === year && invMonth >= 1 && invMonth <= 12) {
      points[invMonth - 1].billed += inv.total;
      points[invMonth - 1].paid += inv.amountPaid;
    }
  }

  return points;
}

export default async function DashboardPage() {
  const { organization, invoices, todayIso } = await getDashboardSummary();
  const monthlyData = buildMonthlyRevenueSeries(invoices, todayIso);

  return (
    <DashboardView
      organization={organization}
      invoices={invoices}
      monthlyData={monthlyData}
      todayIso={todayIso}
    />
  );
}
