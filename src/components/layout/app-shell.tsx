"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Plus } from "lucide-react";
import { FaktoroLogo } from "@/components/layout/faktoro-logo";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import type { Invoice, Organization } from "@/lib/data/types";

interface AppShellProps {
  children: ReactNode;
  organization: Organization;
  invoices: Invoice[];
  pendingCount: number;
  todayIso: string;
}

export function AppShell({
  children,
  organization,
  invoices,
  pendingCount,
  todayIso,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <SidebarNav
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        organization={organization}
        invoices={invoices}
        pendingCount={pendingCount}
        todayIso={todayIso}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-subtle"
            >
              <Menu className="h-5 w-5" />
            </button>
            <FaktoroLogo size="sm" />
          </div>

          <Link
            href="/factures/nouvelle"
            prefetch={false}
            onMouseEnter={() => router.prefetch("/factures/nouvelle")}
            onTouchStart={() => router.prefetch("/factures/nouvelle")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-primary-hover active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Facture</span>
          </Link>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="mx-auto w-full max-w-[1320px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
