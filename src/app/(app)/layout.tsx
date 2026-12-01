import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getShellSummary } from "@/lib/data/supabase/repository";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { organization, invoices, todayIso, pendingBadgeCount } =
    await getShellSummary();

  return (
    <AppShell
      organization={organization}
      invoices={invoices}
      pendingCount={pendingBadgeCount}
      todayIso={todayIso}
    >
      {children}
    </AppShell>
  );
}
