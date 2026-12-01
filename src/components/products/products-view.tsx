"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Package, Plus, Search, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { FilterPill } from "@/components/shared/filter-pill";
import { FloatingField } from "@/components/shared/floating-field";
import { NumberInput } from "@/components/shared/number-input";
import { Reveal } from "@/components/shared/reveal";
import type { Product } from "@/lib/data/types";
import { formatFCFA } from "@/lib/money";
import {
  archiveProductAction,
  saveProductAction,
} from "@/server/actions/products";
import { cn } from "@/lib/utils";

export function ProductsView({
  products,
  defaultTaxRate,
}: {
  products: Product[];
  defaultTaxRate: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [taxFilter, setTaxFilter] = useState<"all" | "taxed" | "exempt">("all");

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState("Forfait");
  const [unitPrice, setUnitPrice] = useState(0);
  const [taxRate, setTaxRate] = useState(defaultTaxRate);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (taxFilter === "taxed" && p.taxRate <= 0) return false;
      if (taxFilter === "exempt" && p.taxRate > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q)
      );
    });
  }, [products, search, taxFilter]);

  function openNew() {
    setEditingId(undefined);
    setName("");
    setDescription("");
    setUnit("Forfait");
    setUnitPrice(0);
    setTaxRate(defaultTaxRate);
    setModalOpen(true);
  }

  function openEdit(p: Product) {
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description);
    setUnit(p.unit);
    setUnitPrice(p.unitPrice);
    setTaxRate(p.taxRate);
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveProductAction({
        id: editingId,
        name,
        description,
        unit,
        unitPrice,
        taxRate,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setModalOpen(false);
      toast.success(editingId ? "Produit mis à jour." : "Produit ajouté.");
      router.refresh();
    });
  }

  function handleArchive(p: Product) {
    startTransition(async () => {
      const res = await archiveProductAction(p.id);
      if (res.ok) {
        toast.success(`${p.name} retiré du catalogue.`);
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Breadcrumbs
            items={[
              { label: "Tableau de bord", href: "/tableau-de-bord" },
              { label: "Produits & services" },
            ]}
          />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Produits &amp; services
          </h1>
          <p className="mt-0.5 text-[13.5px] text-muted">
            Catalogue réutilisable en un clic lors de la création d&apos;une
            facture.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md active:scale-95 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Ajouter un service</span>
        </button>
      </div>

      {/* Barre de filtrage responsive + loupe animée */}
      <Reveal delayMs={50}>
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: "all" as const, label: "Tous", count: products.length },
              {
                key: "taxed" as const,
                label: "Avec TVA",
                count: products.filter((p) => p.taxRate > 0).length,
              },
              {
                key: "exempt" as const,
                label: "Exonérés",
                count: products.filter((p) => p.taxRate === 0).length,
              },
            ].map((item) => (
              <FilterPill
                key={item.key}
                active={taxFilter === item.key}
                count={item.count}
                onClick={() => setTaxFilter(item.key)}
              >
                {item.label}
              </FilterPill>
            ))}
          </div>

          <div
            className={cn(
              "group flex w-full items-center rounded-xl border bg-surface px-2.5 py-1.5 shadow-2xs transition-all duration-200 sm:w-72",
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
              placeholder="Rechercher un service..."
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
      </Reveal>

      {filteredProducts.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            Aucun produit ou service trouvé
          </p>
          <p className="mt-1 text-xs text-muted">
            Essayez un autre filtre ou ajoutez un nouvel article à votre
            catalogue.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((p, idx) => (
            <Reveal key={p.id} delayMs={idx * 55}>
              <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_10px_26px_-6px_rgba(15,23,42,0.08)] active:scale-[0.985]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary/80 to-blue-400 opacity-60 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100"
                />

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                      <Package className="h-4.5 w-4.5" />
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Modifier ${p.name}`}
                        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-subtle hover:text-foreground active:scale-95"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleArchive(p)}
                        aria-label={`Supprimer ${p.name}`}
                        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-subtle hover:text-danger active:scale-95"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h2 className="mt-3.5 text-sm font-bold text-foreground">
                    {p.name}
                  </h2>
                  {p.description && (
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {p.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-muted">
                    <Tag className="h-3 w-3 text-primary" />
                    <strong className="text-foreground">{p.unit}</strong> · TVA{" "}
                    {p.taxRate} %
                  </span>
                  <span className="text-sm font-bold tabular-nums text-foreground">
                    {formatFCFA(p.unitPrice)}
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="animate-pop-in max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">
                {editingId ? "Modifier l'article" : "Nouvel article"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <FloatingField label="Nom du produit ou service" required>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent text-sm text-foreground focus:outline-none"
              />
            </FloatingField>

            <FloatingField label="Description">
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full resize-none bg-transparent text-xs text-foreground focus:outline-none"
              />
            </FloatingField>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FloatingField label="Unité">
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none"
                />
              </FloatingField>
              <FloatingField label="Prix HT (FCFA)" required>
                <NumberInput
                  min={0}
                  value={unitPrice}
                  onChange={setUnitPrice}
                  ariaLabel="Prix HT en FCFA"
                  className="text-sm font-semibold text-foreground"
                />
              </FloatingField>
              <FloatingField label="TVA (%)">
                <NumberInput
                  allowDecimal
                  min={0}
                  max={100}
                  value={taxRate}
                  onChange={setTaxRate}
                  ariaLabel="Taux de TVA"
                  className="text-sm text-foreground"
                />
              </FloatingField>
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-full rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground sm:w-auto"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover active:scale-95 sm:w-auto"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
