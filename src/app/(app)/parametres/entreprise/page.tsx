import type { Metadata } from "next";
import { OrganizationSettingsForm } from "@/components/settings/organization-settings-form";
import { getOrganization } from "@/lib/data/supabase/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paramètres entreprise",
};

export default async function OrganizationSettingsPage() {
  const organization = await getOrganization();
  return <OrganizationSettingsForm organization={organization} />;
}
