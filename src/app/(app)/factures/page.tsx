import type { Metadata } from "next";
import { InvoicesListView } from "@/components/invoices/invoices-list-view";
import { getDashboardSummary } from "@/lib/data/supabase/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Factures",
};

export default async function InvoicesPage() {
  const { invoices, organization, todayIso } = await getDashboardSummary();

  return (
    <InvoicesListView
      invoices={invoices}
      timezone={organization.timezone}
      todayIso={todayIso}
    />
  );
}
