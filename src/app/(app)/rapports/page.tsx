import type { Metadata } from "next";
import {
  ReportsView,
  type ClientReportRow,
} from "@/components/reports/reports-view";
import { listInvoices } from "@/lib/data/supabase/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rapports",
};

export default async function ReportsPage() {
  const allInvoices = await listInvoices();
  const invoices = allInvoices.filter(
    (inv) => inv.status !== "draft" && inv.status !== "cancelled"
  );

  const totalHT = invoices.reduce(
    (sum, i) => sum + (i.subtotal - i.discountAmount),
    0
  );
  const totalVAT = invoices.reduce((sum, i) => sum + i.taxAmount, 0);
  const totalTTC = invoices.reduce((sum, i) => sum + i.total, 0);
  const totalPaid = invoices.reduce((sum, i) => sum + i.amountPaid, 0);

  const byClientMap = new Map<string, ClientReportRow>();
  for (const inv of invoices) {
    const cur = byClientMap.get(inv.clientId) ?? {
      clientId: inv.clientId,
      name: inv.clientSnapshot.name,
      billed: 0,
      paid: 0,
      count: 0,
    };
    cur.billed += inv.total;
    cur.paid += inv.amountPaid;
    cur.count += 1;
    byClientMap.set(inv.clientId, cur);
  }

  const topClients = Array.from(byClientMap.values()).sort(
    (a, b) => b.billed - a.billed
  );

  return (
    <ReportsView
      totalHT={totalHT}
      totalVAT={totalVAT}
      totalTTC={totalTTC}
      totalPaid={totalPaid}
      topClients={topClients}
    />
  );
}
