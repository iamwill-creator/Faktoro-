"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Edit3,
  FilePlus2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { FilterPill } from "@/components/shared/filter-pill";
import { FloatingField } from "@/components/shared/floating-field";
import { ResponsiveSelect } from "@/components/shared/responsive-select";
import { Reveal } from "@/components/shared/reveal";
import { COUNTRIES, type CountryCode } from "@/config/countries";
import type { Client, Invoice } from "@/lib/data/types";
import { formatFCFA } from "@/lib/money";
import {
  deleteOrArchiveClientAction,
  saveClientAction,
} from "@/server/actions/clients";
import { cn } from "@/lib/utils";

interface ClientsViewProps {
  clients: Client[];
  invoices: Invoice[];
}

export function ClientsView({ clients, invoices }: ClientsViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [balanceFilter, setBalanceFilter] = useState<"all" | "pending">("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [countryCode, setCountryCode] = useState<CountryCode>("BJ");
  const [taxId, setTaxId] = useState("");
  const [notes, setNotes] = useState("");

  const statsByClient = useMemo(() => {
    const map = new Map<
      string,
      { count: number; billed: number; pending: number }
    >();
    for (const inv of invoices) {
      if (inv.status === "cancelled" || inv.status === "draft") continue;
      const cur = map.get(inv.clientId) ?? { count: 0, billed: 0, pending: 0 };
      cur.count += 1;
      cur.billed += inv.total;
      cur.pending += Math.max(0, inv.total - inv.amountPaid);
      map.set(inv.clientId, cur);
    }
    return map;
  }, [invoices]);

  const pendingClientsCount = useMemo(() => {
    return clients.filter((c) => (statsByClient.get(c.id)?.pending ?? 0) > 0)
      .length;
  }, [clients, statsByClient]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (
        balanceFilter === "pending" &&
        (statsByClient.get(c.id)?.pending ?? 0) <= 0
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [clients, search, balanceFilter, statsByClient]);

  function openNew() {
    setEditingId(undefined);
    setName("");
    setContactName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setCity("");
    setCountryCode("BJ");
    setTaxId("");
    setNotes("");
    setModalOpen(true);
  }

  function openEdit(client: Client) {
    setEditingId(client.id);
    setName(client.name);
    setContactName(client.contactName);
    setEmail(client.email);
    setPhone(client.phone);
    setAddress(client.address);
    setCity(client.city);
    setCountryCode(client.countryCode);
    setTaxId(client.taxId);
    setNotes(client.notes);
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveClientAction({
        id: editingId,
        name,
        contactName,
        email,
        phone,
        address,
        city,
        countryCode,
        taxId,
        notes,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setModalOpen(false);
      toast.success(editingId ? "Client mis à jour." : "Client ajouté.");
      router.refresh();
    });
  }

  function handleArchive(client: Client) {
    startTransition(async () => {
      const res = await deleteOrArchiveClientAction(client.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        res.data.archived
          ? `${client.name} archivé (factures émises conservées).`
          : `${client.name} supprimé.`
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Breadcrumbs
            items={[
              { label: "Tableau de bord", href: "/tableau-de-bord" },
              { label: "Clients" },
            ]}
          />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Clients
          </h1>
          <p className="mt-0.5 text-[13.5px] text-muted">
            Gérez vos clients, coordonnées de contact et soldes en attente.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau client</span>
        </button>
      </div>

      <Reveal delayMs={60}>
      <div className="rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="flex flex-col gap-3 border-b border-border bg-surface-subtle/35 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <FilterPill
              active={balanceFilter === "all"}
              count={clients.length}
              onClick={() => setBalanceFilter("all")}
            >
              Tous
            </FilterPill>
            <FilterPill
              active={balanceFilter === "pending"}
              count={pendingClientsCount}
              onClick={() => setBalanceFilter("pending")}
            >
              Avec solde dû
            </FilterPill>
          </div>

          <div
            className={cn(
              "group flex w-full items-center rounded-xl border bg-surface px-2.5 py-1.5 shadow-2xs transition-all duration-200 sm:w-80",
              searchFocused || search
                ? "border-primary ring-3 ring-primary/15"
                : "border-border hover:border-primary/40"
            )}
          >
            <span
              className={cn(
                "mr-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                searchFocused || search
                  ? "bg-primary text-white"
                  : "bg-surface-subtle text-muted group-hover:bg-primary-soft group-hover:text-primary"
              )}
            >
              <Search
                className={cn(
                  "h-3.5 w-3.5",
                  searchFocused || search
                    ? "animate-loupe-active"
                    : "animate-loupe-hover"
                )}
              />
            </span>
            <input
              type="search"
              value={search}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un client, ville, e-mail..."
              className="w-full bg-transparent text-xs font-medium text-foreground placeholder:text-muted-light focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Effacer la recherche"
                className="ml-1 rounded-md p-0.5 text-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              Aucun client trouvé
            </p>
            <p className="mt-1 text-xs text-muted">
              Ajoutez un premier client pour commencer à facturer.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {filtered.map((client) => {
              const st = statsByClient.get(client.id) ?? {
                count: 0,
                billed: 0,
                pending: 0,
              };
              const country = COUNTRIES[client.countryCode];

              return (
                <div
                  key={client.id}
                  className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-surface-subtle/40 md:flex-row md:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/clients/${client.id}`}
                        className="text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {client.name}
                      </Link>
                      {client.taxId && (
                        <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-muted">
                          {country.taxIdLabel} : {client.taxId}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      {client.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-muted-light" />
                          {client.email}
                        </span>
                      )}
                      {client.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-muted-light" />
                          {client.phone}
                        </span>
                      )}
                      {(client.address || client.city) && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-muted-light" />
                          {[client.address, client.city, country.name]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end">
                    <div className="text-left tabular-nums md:text-right">
                      <p className="text-xs font-semibold text-foreground">
                        {formatFCFA(st.billed)} facturés
                      </p>
                      <p className="text-[11.5px] text-muted">
                        {st.pending > 0
                          ? `En attente : ${formatFCFA(st.pending)}`
                          : `${st.count} facture${st.count > 1 ? "s" : ""}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <Link
                        href={`/factures/nouvelle?client=${client.id}`}
                        title="Créer une facture pour ce client"
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-subtle"
                      >
                        <FilePlus2 className="h-3.5 w-3.5 text-primary" />
                        <span>Facturer</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(client)}
                        aria-label={`Modifier ${client.name}`}
                        className="rounded-lg p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleArchive(client)}
                        aria-label={`Archiver ${client.name}`}
                        className="rounded-lg p-1.5 text-muted hover:bg-surface-subtle hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      </Reveal>

      {/* Modale Création / Édition Client */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">
                {editingId ? "Modifier le client" : "Nouveau client"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <FloatingField
              label="Nom ou raison sociale"
              required
              icon={<Building2 className="h-4 w-4" />}
            >
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex : Sèmè Agro Industries SARL"
                className="w-full bg-transparent text-sm text-foreground focus:outline-none"
              />
            </FloatingField>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <FloatingField label="Interlocuteur">
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Nom du contact"
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none"
                />
              </FloatingField>

              <FloatingField label="Pays">
                <ResponsiveSelect
                  title="Choisir un pays"
                  ariaLabel="Pays du client"
                  value={countryCode}
                  onChange={(val) => setCountryCode(val as CountryCode)}
                  options={Object.values(COUNTRIES).map((c) => ({
                    value: c.code,
                    label: `${c.name} (${c.phoneDialCode})`,
                    sublabel: `${c.currency} · TVA ${c.defaultTaxRate} %`,
                  }))}
                />
              </FloatingField>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <FloatingField
                label="Adresse e-mail"
                icon={<Mail className="h-4 w-4" />}
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="compta@client.bj"
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none"
                />
              </FloatingField>

              <FloatingField
                label="Téléphone (WhatsApp)"
                icon={<Phone className="h-4 w-4" />}
              >
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+229 01 97 00 00 00"
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none"
                />
              </FloatingField>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <FloatingField
                label="Adresse"
                icon={<MapPin className="h-4 w-4" />}
              >
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Quartier, rue..."
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none"
                />
              </FloatingField>

              <FloatingField label="Ville">
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Cotonou, Dakar, Abidjan..."
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none"
                />
              </FloatingField>
            </div>

            <FloatingField
              label={`Identifiant fiscal (${COUNTRIES[countryCode].taxIdLabel})`}
            >
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="Optionnel"
                className="w-full bg-transparent text-sm text-foreground focus:outline-none"
              />
            </FloatingField>

            <FloatingField label="Notes internes">
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full resize-none bg-transparent text-xs text-foreground focus:outline-none"
              />
            </FloatingField>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
              >
                {editingId ? "Enregistrer" : "Créer le client"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
