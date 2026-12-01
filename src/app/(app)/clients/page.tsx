import type { Metadata } from "next";
import { ClientsView } from "@/components/clients/clients-view";
import { listClients, listInvoices } from "@/lib/data/supabase/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clients",
};

export default async function ClientsPage() {
  const [clients, invoices] = await Promise.all([
    listClients(),
    listInvoices(),
  ]);

  return <ClientsView clients={clients} invoices={invoices} />;
}
