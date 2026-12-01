import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicInvoiceView } from "@/components/invoices/public-invoice-view";
import { getPublicInvoiceByToken } from "@/lib/data/supabase/repository";
import {
  getInvoiceDisplayStatus,
  getTodayIsoInTimezone,
} from "@/lib/invoice/status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Consultation de facture",
  robots: { index: false, follow: false },
};

export default async function PublicInvoicePage(
  props: PageProps<"/facture/[token]">
) {
  const { token } = await props.params;
  const result = await getPublicInvoiceByToken(token);
  if (!result) notFound();

  const { invoice, timezone } = result;
  const todayIso = getTodayIsoInTimezone(timezone);
  const displayStatus = getInvoiceDisplayStatus({
    status: invoice.status,
    dueDate: invoice.dueDate,
    timezone,
    todayIso,
  });

  return <PublicInvoiceView invoice={invoice} displayStatus={displayStatus} />;
}
