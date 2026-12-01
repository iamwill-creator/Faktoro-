"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BarChart3,
  ChevronsUpDown,
  FileText,
  HelpCircle,
  Home,
  Moon,
  Package,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { FaktoroLogo } from "@/components/layout/faktoro-logo";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import type { Invoice, Organization } from "@/lib/data/types";
import { getInvoiceDisplayStatus } from "@/lib/invoice/status";
import { formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const BOTTOM_NAV: NavItem[] = [
  { label: "Aide & support", href: "/aide", icon: HelpCircle },
  { label: "Paramètres", href: "/parametres/entreprise", icon: Settings },
];

interface SidebarContentProps {
  organization: Organization;
  pendingCount: number;
  onNavigate?: () => void;
  onOpenSearch: () => void;
}

function SidebarContent({
  organization,
  pendingCount,
  onNavigate,
  onOpenSearch,
}: SidebarContentProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const primaryNav: NavItem[] = [
    { label: "Tableau de bord", href: "/tableau-de-bord", icon: Home },
    {
      label: "Factures",
      href: "/factures",
      icon: FileText,
      badge: pendingCount,
    },
    { label: "Clients", href: "/clients", icon: Users },
    { label: "Produits & services", href: "/produits", icon: Package },
    { label: "Paiements", href: "/paiements", icon: Wallet },
    { label: "Rapports", href: "/rapports", icon: BarChart3 },
  ];

  return (
    <div className="flex h-full flex-col justify-between px-3.5 py-4">
      <div>
        <div className="flex items-center justify-between px-1.5 pb-4">
          <FaktoroLogo showMotto size="md" />
        </div>

        {/* Barre de recherche latérale optimisée avec loupe animée */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="group relative mb-5 flex w-full items-center justify-between overflow-hidden rounded-xl border border-border bg-surface-subtle/80 px-3 py-2.5 text-left text-[13px] text-muted shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-surface hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          />
          <span className="flex items-center gap-2.5">
            <span className="relative flex h-6 w-6 items-center justify-center rounded-lg bg-surface text-muted-light ring-1 ring-border/80 transition-colors duration-200 group-hover:bg-primary-soft group-hover:text-primary group-hover:ring-primary/30">
              <Search className="h-3.5 w-3.5 animate-loupe-hover transition-colors" />
            </span>
            <span className="font-medium transition-colors group-hover:text-foreground">
              Rechercher...
            </span>
          </span>
          <kbd className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10.5px] font-semibold text-muted shadow-2xs transition-all duration-200 group-hover:border-primary/30 group-hover:text-primary">
            ⌘F
          </kbd>
        </button>

        <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-light">
          Menu
        </div>

        <nav aria-label="Navigation principale" className="space-y-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/tableau-de-bord" &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onMouseEnter={() => router.prefetch(item.href)}
                onTouchStart={() => router.prefetch(item.href)}
                onClick={onNavigate}
                className={cn(
                  "group flex items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary-soft text-primary font-semibold shadow-2xs dark:bg-primary/15 dark:text-blue-400"
                    : "text-muted hover:translate-x-0.5 hover:bg-surface-subtle hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110",
                      isActive
                        ? "text-primary dark:text-blue-400"
                        : "text-muted-light group-hover:text-foreground"
                    )}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-transform duration-200 group-hover:scale-105",
                      isActive
                        ? "bg-primary text-white"
                        : "bg-surface-subtle text-muted border border-border"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-border/70 pt-4">
        {BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href.startsWith("/parametres") &&
              pathname.startsWith("/parametres"));

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onMouseEnter={() => router.prefetch(item.href)}
              onTouchStart={() => router.prefetch(item.href)}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all duration-200",
                isActive
                  ? "bg-primary-soft text-primary font-semibold"
                  : "text-muted hover:translate-x-0.5 hover:bg-surface-subtle hover:text-foreground"
              )}
            >
              <Icon className="h-[18px] w-[18px] text-muted-light transition-transform duration-200 group-hover:scale-110 group-hover:text-foreground" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="flex items-center justify-between rounded-xl px-3 py-2 text-[13.5px] font-medium text-muted">
          <span className="flex items-center gap-3">
            <Moon className="h-[18px] w-[18px] text-muted-light" />
            <span>Mode sombre</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Activer le mode sombre"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={cn(
              "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              isDark ? "bg-primary" : "bg-border-strong/80"
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform duration-200",
                isDark ? "translate-x-4.5" : "translate-x-0.5"
              )}
            />
          </button>
        </div>

        <div className="pt-2">
          <Link
            href="/parametres/compte"
            prefetch={false}
            onMouseEnter={() => router.prefetch("/parametres/compte")}
            onTouchStart={() => router.prefetch("/parametres/compte")}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center justify-between gap-2.5 overflow-hidden rounded-xl border p-2.5 shadow-2xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface hover:shadow-sm active:scale-[0.98]",
              pathname === "/parametres/compte"
                ? "border-primary/40 bg-primary-soft/70 ring-2 ring-primary/15 dark:bg-primary/15"
                : "border-border bg-surface-subtle/60"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 w-1 bg-primary transition-opacity duration-200",
                pathname === "/parametres/compte"
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100"
              )}
            />
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-bold text-primary ring-1 ring-primary/20 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
                {organization.ownerInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-foreground transition-colors group-hover:text-primary">
                  {organization.ownerName}
                </p>
                <p className="truncate text-[11.5px] text-muted">
                  {organization.ownerEmail}
                </p>
              </div>
            </div>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-light transition-all duration-200 group-hover:scale-110 group-hover:text-primary" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function QuickSearchModal({
  open,
  onClose,
  invoices,
  timezone,
  todayIso,
}: {
  open: boolean;
  onClose: () => void;
  invoices: Invoice[];
  timezone: string;
  todayIso: string;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery("");
    }
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matches = invoices
    .filter((inv) => {
      if (!q) return true;
      return (
        (inv.number ?? "brouillon").toLowerCase().includes(q) ||
        inv.clientSnapshot.name.toLowerCase().includes(q) ||
        inv.clientSnapshot.city.toLowerCase().includes(q)
      );
    })
    .slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-20 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Recherche rapide"
    >
      <div
        className="animate-pop-in w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="group flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search
            className={cn(
              "h-4 w-4 text-primary transition-transform",
              query ? "animate-loupe-active" : "animate-loupe-hover"
            )}
          />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une facture (FAC-2026...), un client ou une ville..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-light focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la recherche"
            className="rounded-lg p-1 text-muted hover:bg-surface-subtle hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-light">
            <Sparkles className="h-3 w-3 text-primary" />
            <span>Accès rapide</span>
          </div>
          <Link
            href="/factures/nouvelle"
            onClick={onClose}
            className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-primary hover:bg-primary-soft"
          >
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Créer une nouvelle facture
            </span>
            <span className="text-xs text-muted">Raccourci</span>
          </Link>

          <div className="mt-2 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-light">
            Factures correspondantes
          </div>
          {matches.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted">
              Aucune facture trouvée pour « {query} ».
            </p>
          ) : (
            <div className="space-y-0.5">
              {matches.map((inv) => {
                const displayStatus = getInvoiceDisplayStatus({
                  status: inv.status,
                  dueDate: inv.dueDate,
                  timezone,
                  todayIso,
                });
                return (
                  <Link
                    key={inv.id}
                    href={`/factures/${inv.id}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-surface-subtle"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {inv.number ?? "Brouillon"}
                        </span>
                        <InvoiceStatusBadge status={displayStatus} />
                      </div>
                      <p className="truncate text-xs text-muted">
                        {inv.clientSnapshot.name} · {inv.clientSnapshot.city}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-foreground">
                      {formatFCFA(inv.total)}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface SidebarNavProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  organization: Organization;
  invoices: Invoice[];
  pendingCount: number;
  todayIso: string;
}

export function SidebarNav({
  mobileOpen,
  onCloseMobile,
  organization,
  invoices,
  pendingCount,
  todayIso,
}: SidebarNavProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        (e.key.toLowerCase() === "f" || e.key.toLowerCase() === "k")
      ) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        onCloseMobile();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCloseMobile]);

  return (
    <>
      <aside className="hidden w-[256px] shrink-0 border-r border-border bg-surface lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent
            organization={organization}
            pendingCount={pendingCount}
            onOpenSearch={() => setSearchOpen(true)}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="animate-pop-in relative z-10 flex w-[276px] max-w-[85vw] flex-col bg-surface shadow-2xl">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fermer le menu"
              className="absolute top-4 right-3 rounded-lg p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              organization={organization}
              pendingCount={pendingCount}
              onNavigate={onCloseMobile}
              onOpenSearch={() => {
                onCloseMobile();
                setSearchOpen(true);
              }}
            />
          </aside>
        </div>
      )}

      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        invoices={invoices}
        timezone={organization.timezone}
        todayIso={todayIso}
      />
    </>
  );
}
