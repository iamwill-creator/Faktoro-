import type { Metadata } from "next";
import { BillingSettingsForm } from "@/components/settings/billing-settings-form";
import {
  getNextInvoiceNumberPreview,
  getOrganization,
} from "@/lib/data/supabase/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paramètres facturation",
};

export default async function BillingSettingsPage() {
  const [organization, nextNumberPreview] = await Promise.all([
    getOrganization(),
    getNextInvoiceNumberPreview(),
  ]);

  return (
    <BillingSettingsForm
      organization={organization}
      nextNumberPreview={nextNumberPreview}
    />
  );
}
