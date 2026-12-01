import type { Metadata } from "next";
import { PaymentsView } from "@/components/payments/payments-view";
import { listPayments } from "@/lib/data/supabase/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paiements",
};

export default async function PaymentsPage() {
  const payments = await listPayments();
  return <PaymentsView payments={payments} />;
}
