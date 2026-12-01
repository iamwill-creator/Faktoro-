import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvoiceDetailView } from "@/components/invoices/invoice-detail-view";
import {
  getInvoiceById,
  getOrganization,
  getPaymentsForInvoice,
} from "@/lib/data/supabase/repository";
import { getTodayIsoInTimezone } from "@/lib/invoice/status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Détail facture",
};

export default async function InvoiceDetailPage(
  props: PageProps<"/factures/[id]">
) {
  const { id } = await props.params;
  const [invoice, organization] = await Promise.all([
    getInvoiceById(id),
    getOrganization(),
  ]);
  if (!invoice) notFound();

  const payments = await getPaymentsForInvoice(invoice.id);
  const todayIso = getTodayIsoInTimezone(organization.timezone);

  return (
    <InvoiceDetailView
      invoice={invoice}
      payments={payments}
      timezone={organization.timezone}
      todayIso={todayIso}
    />
  );
}
