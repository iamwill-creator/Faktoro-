import type { Metadata } from "next";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import {
  getNextInvoiceNumberPreview,
  getOrganization,
  listClients,
  listProducts,
} from "@/lib/data/supabase/repository";
import { getTodayIsoInTimezone } from "@/lib/invoice/status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nouvelle facture",
};

export default async function NewInvoicePage(
  props: PageProps<"/factures/nouvelle">
) {
  const searchParams = await props.searchParams;
  const clientParam =
    typeof searchParams.client === "string" ? searchParams.client : undefined;

  const [organization, clients, products, nextNumberPreview] =
    await Promise.all([
      getOrganization(),
      listClients(),
      listProducts(),
      getNextInvoiceNumberPreview(),
    ]);

  const todayIso = getTodayIsoInTimezone(organization.timezone);

  const dueDateObj = new Date(`${todayIso}T00:00:00Z`);
  dueDateObj.setUTCDate(
    dueDateObj.getUTCDate() + organization.defaultPaymentTermsDays
  );
  const defaultDueIso = dueDateObj.toISOString().slice(0, 10);

  return (
    <InvoiceForm
      organization={organization}
      clients={clients}
      products={products}
      nextNumberPreview={nextNumberPreview}
      todayIso={todayIso}
      defaultDueIso={defaultDueIso}
      preselectedClientId={clientParam}
    />
  );
}
