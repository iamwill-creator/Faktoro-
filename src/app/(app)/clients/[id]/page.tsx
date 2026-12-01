import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilePlus2, Mail, MapPin, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import { COUNTRIES } from "@/config/countries";
import {
  getClientById,
  getOrganization,
  listInvoices,
} from "@/lib/data/supabase/repository";
import {
  getInvoiceDisplayStatus,
  getTodayIsoInTimezone,
} from "@/lib/invoice/status";
import { formatDateFR, formatFCFA } from "@/lib/money";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fiche client",
};

export default async function ClientDetailPage(
  props: PageProps<"/clients/[id]">
) {
  const { id } = await props.params;
  const [client, org, allInvoices] = await Promise.all([
    getClientById(id),
    getOrganization(),
    listInvoices(),
  ]);
  if (!client) notFound();

  const todayIso = getTodayIsoInTimezone(org.timezone);
  const invoices = allInvoices.filter((inv) => inv.clientId === client.id);
  const issued = invoices.filter(
    (inv) => inv.status !== "draft" && inv.status !== "cancelled"
  );

  const billed = issued.reduce((sum, i) => sum + i.total, 0);
  const paid = issued.reduce((sum, i) => sum + i.amountPaid, 0);
  const pending = Math.max(0, billed - paid);
  const country = COUNTRIES[client.countryCode];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Breadcrumbs
            items={[
              { label: "Clients", href: "/clients" },
              { label: client.name },
            ]}
          />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {client.name}
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            {country.taxIdLabel} : {client.taxId || "Non renseigné"} ·{" "}
            {country.name}
          </p>
        </div>

        <Link
          href={`/factures/nouvelle?client=${client.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>Nouvelle facture pour ce client</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Montant facturé</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-foreground">
            {formatFCFA(billed)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Montant payé</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatFCFA(paid)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Reste en attente</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-foreground">
            {formatFCFA(pending)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-5 text-xs lg:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">Coordonnées</h2>
          {client.contactName && (
            <p className="text-foreground">
              Contact : <strong>{client.contactName}</strong>
            </p>
          )}
          {client.email && (
            <p className="flex items-center gap-2 text-muted">
              <Mail className="h-3.5 w-3.5" />
              {client.email}
            </p>
          )}
          {client.phone && (
            <p className="flex items-center gap-2 text-muted">
              <Phone className="h-3.5 w-3.5" />
              {client.phone}
            </p>
          )}
          {(client.address || client.city) && (
            <p className="flex items-center gap-2 text-muted">
              <MapPin className="h-3.5 w-3.5" />
              {[client.address, client.city, country.name]
                .filter(Boolean)
                .join(", ")}
            </p>
          )}
          {client.notes && (
            <p className="border-t border-border pt-3 text-muted">
              {client.notes}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-8">
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            Factures du client ({invoices.length})
          </h2>
          {invoices.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted">
              Aucune facture pour ce client.
            </p>
          ) : (
            <div className="divide-y divide-border/70">
              {invoices.map((inv) => {
                const display = getInvoiceDisplayStatus({
                  status: inv.status,
                  dueDate: inv.dueDate,
                  timezone: org.timezone,
                  todayIso,
                });
                return (
                  <Link
                    key={inv.id}
                    href={`/factures/${inv.id}`}
                    className="flex items-center justify-between gap-3 py-3 text-xs transition-colors hover:bg-surface-subtle/50"
                  >
                    <div>
                      <p className="font-semibold text-foreground">
                        {inv.number ?? "Brouillon"}
                      </p>
                      <p className="text-muted">
                        Émise le {formatDateFR(inv.issueDate)} · Échéance{" "}
                        {formatDateFR(inv.dueDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <InvoiceStatusBadge status={display} />
                      <span className="font-bold tabular-nums text-foreground">
                        {formatFCFA(inv.total)}
                      </span>
                    </div>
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
