import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import {
  getInvoiceById,
  getNextInvoiceNumberPreview,
  getOrganization,
  listClients,
  listProducts,
} from "@/lib/data/supabase/repository";
import { getTodayIsoInTimezone } from "@/lib/invoice/status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modifier le brouillon",
};

export default async function EditInvoicePage(
  props: PageProps<"/factures/[id]/modifier">
) {
  const { id } = await props.params;
  const invoice = await getInvoiceById(id);
  if (!invoice) notFound();

  if (invoice.status !== "draft") {
    redirect(`/factures/${invoice.id}`);
  }

  const [organization, clients, products, nextNumberPreview] =
    await Promise.all([
      getOrganization(),
      listClients(),
      listProducts(),
      getNextInvoiceNumberPreview(),
    ]);
  const todayIso = getTodayIsoInTimezone(organization.timezone);

  return (
    <InvoiceForm
      organization={organization}
      clients={clients}
      products={products}
      nextNumberPreview={nextNumberPreview}
      todayIso={todayIso}
      defaultDueIso={invoice.dueDate}
      initialInvoice={invoice}
    />
  );
}
