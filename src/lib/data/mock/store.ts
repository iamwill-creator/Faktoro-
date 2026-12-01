import { COUNTRIES } from "@/config/countries";
import { calculateInvoiceTotals } from "@/lib/invoice/calculations";
import {
  getInvoiceDisplayStatus,
  getTodayIsoInTimezone,
} from "@/lib/invoice/status";
import type {
  Client,
  ClientSnapshot,
  Invoice,
  Organization,
  OrganizationSnapshot,
  Payment,
  PaymentMethod,
  Product,
} from "@/lib/data/types";
import type { DiscountType } from "@/lib/invoice/calculations";

interface FaktoroMemoryStore {
  organization: Organization;
  clients: Client[];
  products: Product[];
  invoices: Invoice[];
  payments: Payment[];
  counterYear: number;
  lastNumber: number;
}

function makeClientSnapshot(client: Client): ClientSnapshot {
  return {
    id: client.id,
    name: client.name,
    contactName: client.contactName,
    email: client.email,
    phone: client.phone,
    address: client.address,
    city: client.city,
    taxId: client.taxId,
  };
}

function makeOrgSnapshot(org: Organization): OrganizationSnapshot {
  return {
    name: org.name,
    legalName: org.legalName,
    email: org.email,
    phone: org.phone,
    address: org.address,
    city: org.city,
    countryCode: org.countryCode,
    taxId: org.taxId,
    rccm: org.rccm,
    logoDataUrl: org.logoDataUrl,
    paymentDetails: { ...org.paymentDetails },
    signatureName: org.signatureName,
  };
}

function makeToken(): string {
  return `tok_${Math.random().toString(36).slice(2, 10)}${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function createInitialStore(): FaktoroMemoryStore {
  const org: Organization = {
    id: "org-1",
    name: "Atelier Bénin Digital",
    legalName: "Atelier Bénin Digital SARL",
    email: "facturation@atelierbenin.bj",
    phone: "+229 01 97 45 12 80",
    address: "Lot 412, Quartier Haie Vive",
    city: "Cotonou",
    countryCode: "BJ",
    timezone: "Africa/Porto-Novo",
    currency: "XOF",
    taxId: "3202418945102",
    rccm: "RB/COT/24 B 38192",
    logoDataUrl: null,
    defaultTaxRate: 18,
    invoicePrefix: "FAC",
    defaultPaymentTermsDays: 30,
    defaultNotes:
      "Merci pour votre confiance. Paiement possible par Mobile Money ou virement.",
    defaultTerms:
      "Tout retard de paiement entraîne des pénalités de 10 % l'an.",
    paymentDetails: {
      bankName: "BOA Bénin",
      accountNumber: "BJ061 01001 00451238901 44",
      wavePhone: "+229 01 97 45 12 80",
      orangeMoneyPhone: "",
      mtnMomoPhone: "+229 01 97 45 12 80",
      moovMoneyPhone: "+229 01 95 18 22 40",
    },
    signatureName: "Koffi Mensah",
    ownerName: "Koffi Mensah",
    ownerEmail: "koffi@atelierbenin.bj",
    ownerInitials: "KM",
  };

  const clients: Client[] = [
    {
      id: "cli-1",
      name: "Sèmè Agro Industries SARL",
      contactName: "Chantal Agossa",
      email: "compta@semeagro.bj",
      phone: "+229 01 96 11 22 33",
      address: "Zone Industrielle de Sèmè-Podji",
      city: "Cotonou",
      countryCode: "BJ",
      taxId: "3201904412890",
      notes: "Règlement habituel sous 30 jours par virement.",
      archivedAt: null,
      createdAt: "2026-03-10",
    },
    {
      id: "cli-2",
      name: "Teranga Logistics SA",
      contactName: "Moussa Diop",
      email: "finance@terangalogistics.sn",
      phone: "+221 77 542 18 90",
      address: "14 Rue Carnot, Plateau",
      city: "Dakar",
      countryCode: "SN",
      taxId: "004819204 2G3",
      notes: "Client grand compte — paiement Wave ou virement.",
      archivedAt: null,
      createdAt: "2026-04-02",
    },
    {
      id: "cli-3",
      name: "Lagune Studio Abidjan",
      contactName: "Awa Koné",
      email: "awa@lagunestudio.ci",
      phone: "+225 07 48 92 10 15",
      address: "Cocody Riviera Palmeraie",
      city: "Abidjan",
      countryCode: "CI",
      taxId: "CI-2023-084921",
      notes: "",
      archivedAt: null,
      createdAt: "2026-05-14",
    },
    {
      id: "cli-4",
      name: "Clinique Les Cocotiers",
      contactName: "Dr. Serge Dossou",
      email: "direction@cliniquecocotiers.bj",
      phone: "+229 01 95 30 40 50",
      address: "Boulevard de la Marina",
      city: "Cotonou",
      countryCode: "BJ",
      taxId: "3201500987123",
      notes: "",
      archivedAt: null,
      createdAt: "2026-06-21",
    },
    {
      id: "cli-5",
      name: "Bénin Soleil Énergie",
      contactName: "Félix Houngbédji",
      email: "felix@beninsoleil.bj",
      phone: "+229 01 94 78 65 43",
      address: "Quartier Ouando",
      city: "Porto-Novo",
      countryCode: "BJ",
      taxId: "3202201122334",
      notes: "",
      archivedAt: null,
      createdAt: "2026-08-05",
    },
    {
      id: "cli-6",
      name: "Nokoué Distribution",
      contactName: "Blandine Zinsou",
      email: "achats@nokoue-distrib.bj",
      phone: "+229 01 97 80 90 12",
      address: "Carrefour Tankpè",
      city: "Abomey-Calavi",
      countryCode: "BJ",
      taxId: "3202011998877",
      notes: "",
      archivedAt: null,
      createdAt: "2026-09-12",
    },
    {
      id: "cli-7",
      name: "Boutique Akwa Prestige",
      contactName: "Sandrine Mbarga",
      email: "contact@akwaprestige.cm",
      phone: "+237 6 99 12 34 56",
      address: "Boulevard de la Liberté, Akwa",
      city: "Douala",
      countryCode: "CM",
      taxId: "M042100998812K",
      notes: "",
      archivedAt: null,
      createdAt: "2026-09-25",
    },
  ];

  const products: Product[] = [
    {
      id: "prod-1",
      name: "Identité visuelle complète",
      description: "Logo, charte graphique, déclinaisons imprimées et réseaux sociaux",
      unit: "Forfait",
      unitPrice: 450_000,
      taxRate: 18,
      archivedAt: null,
    },
    {
      id: "prod-2",
      name: "Développement site vitrine Next.js",
      description: "Conception, intégration responsive, SEO de base et mise en ligne",
      unit: "Forfait",
      unitPrice: 750_000,
      taxRate: 18,
      archivedAt: null,
    },
    {
      id: "prod-3",
      name: "Maintenance & infogérance mensuelle",
      description: "Mises à jour de sécurité, sauvegardes et support prioritaire",
      unit: "Mois",
      unitPrice: 125_000,
      taxRate: 18,
      archivedAt: null,
    },
    {
      id: "prod-4",
      name: "Formation équipe digitale (journée)",
      description: "Session pratique sur site ou en visioconférence",
      unit: "Jour",
      unitPrice: 175_000,
      taxRate: 18,
      archivedAt: null,
    },
    {
      id: "prod-5",
      name: "Hébergement & nom de domaine annuel",
      description: "Renouvellement infrastructure cloud et certificat SSL",
      unit: "An",
      unitPrice: 95_000,
      taxRate: 0,
      archivedAt: null,
    },
  ];

  const orgSnap = makeOrgSnapshot(org);

  function buildSeedInvoice(params: {
    id: string;
    number: string | null;
    status: Invoice["status"];
    issueDate: string;
    dueDate: string;
    client: Client;
    items: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      taxRate: number;
      productId?: string | null;
    }>;
    discountType?: DiscountType;
    discountValue?: number;
    amountPaid?: number;
    token?: string | null;
    cancellationReason?: string | null;
  }): Invoice {
    const calc = calculateInvoiceTotals({
      items: params.items,
      discountType: params.discountType ?? "none",
      discountValue: params.discountValue ?? 0,
      amountPaid: params.amountPaid ?? 0,
    });

    return {
      id: params.id,
      number: params.number,
      status: params.status,
      issueDate: params.issueDate,
      dueDate: params.dueDate,
      currency: org.currency,
      clientId: params.client.id,
      clientSnapshot: makeClientSnapshot(params.client),
      orgSnapshot: orgSnap,
      items: params.items.map((item, idx) => ({
        id: `${params.id}-item-${idx + 1}`,
        productId: item.productId ?? null,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate,
        lineSubtotal: calc.lines[idx].lineSubtotal,
      })),
      discountType: params.discountType ?? "none",
      discountValue: params.discountValue ?? 0,
      subtotal: calc.subtotal,
      discountAmount: calc.discountAmount,
      taxAmount: calc.taxAmount,
      total: calc.total,
      amountPaid: calc.amountPaid,
      notes: org.defaultNotes,
      terms: org.defaultTerms,
      replacesInvoiceId: null,
      replacesInvoiceNumber: null,
      replacedByInvoiceId: null,
      replacedByInvoiceNumber: null,
      cancellationReason: params.cancellationReason ?? null,
      publicToken: params.token ?? null,
      publicLinkEnabled: params.number !== null,
      issuedAt: params.number ? `${params.issueDate}T10:15:00Z` : null,
      paidAt:
        params.status === "paid" ? `${params.issueDate}T16:40:00Z` : null,
      cancelledAt:
        params.status === "cancelled" ? `${params.issueDate}T17:00:00Z` : null,
      events: [
        {
          id: `${params.id}-evt-1`,
          type: "created",
          label: "Facture créée",
          createdAt: `${params.issueDate}T09:00:00Z`,
        },
        ...(params.number
          ? [
              {
                id: `${params.id}-evt-2`,
                type: "issued" as const,
                label: `Facture émise sous le n° ${params.number}`,
                createdAt: `${params.issueDate}T10:15:00Z`,
              },
            ]
          : []),
      ],
      createdAt: `${params.issueDate}T09:00:00Z`,
    };
  }

  const invoices: Invoice[] = [
    buildSeedInvoice({
      id: "inv-001",
      number: "FAC-2026-0042",
      status: "sent",
      issueDate: "2026-11-22",
      dueDate: "2026-12-22",
      client: clients[0],
      items: [
        {
          productId: "prod-2",
          description: "Développement site vitrine Next.js",
          quantity: 1,
          unitPrice: 750_000,
          taxRate: 18,
        },
      ],
      token: "tok_seme0042demo",
    }),
    buildSeedInvoice({
      id: "inv-002",
      number: "FAC-2026-0041",
      status: "partial",
      issueDate: "2026-11-18",
      dueDate: "2026-12-18",
      client: clients[1],
      items: [
        {
          productId: "prod-2",
          description: "Portail client suivi colis",
          quantity: 1,
          unitPrice: 950_000,
          taxRate: 18,
        },
        {
          productId: "prod-3",
          description: "Maintenance & infogérance mensuelle",
          quantity: 2,
          unitPrice: 125_000,
          taxRate: 18,
        },
      ],
      amountPaid: 700_000,
      token: "tok_teranga0041demo",
    }),
    buildSeedInvoice({
      id: "inv-003",
      number: "FAC-2026-0040",
      status: "paid",
      issueDate: "2026-11-12",
      dueDate: "2026-11-26",
      client: clients[2],
      items: [
        {
          productId: "prod-1",
          description: "Identité visuelle complète",
          quantity: 1,
          unitPrice: 450_000,
          taxRate: 18,
        },
        {
          description: "Kit templates réseaux sociaux",
          quantity: 1,
          unitPrice: 50_000,
          taxRate: 18,
        },
      ],
      amountPaid: 590_000,
      token: "tok_lagune0040demo",
    }),
    buildSeedInvoice({
      id: "inv-004",
      number: "FAC-2026-0039",
      status: "sent",
      issueDate: "2026-10-15",
      dueDate: "2026-11-14",
      client: clients[3],
      items: [
        {
          description: "Refonte prise de rendez-vous en ligne",
          quantity: 1,
          unitPrice: 400_000,
          taxRate: 18,
        },
      ],
      token: "tok_clinique0039demo",
    }),
    buildSeedInvoice({
      id: "inv-005",
      number: null,
      status: "draft",
      issueDate: "2026-11-27",
      dueDate: "2026-12-27",
      client: clients[4],
      items: [
        {
          productId: "prod-4",
          description: "Formation équipe digitale (journée)",
          quantity: 2,
          unitPrice: 175_000,
          taxRate: 18,
        },
      ],
    }),
    buildSeedInvoice({
      id: "inv-006",
      number: "FAC-2026-0038",
      status: "partial",
      issueDate: "2026-10-10",
      dueDate: "2026-11-10",
      client: clients[5],
      items: [
        {
          description: "Catalogue B2B et module commande WhatsApp",
          quantity: 1,
          unitPrice: 900_000,
          taxRate: 18,
        },
      ],
      amountPaid: 500_000,
      token: "tok_nokoue0038demo",
    }),
    buildSeedInvoice({
      id: "inv-007",
      number: "FAC-2026-0037",
      status: "paid",
      issueDate: "2026-11-02",
      dueDate: "2026-11-16",
      client: clients[6],
      items: [
        {
          description: "Boutique e-commerce + intégration Mobile Money",
          quantity: 1,
          unitPrice: 1_400_000,
          taxRate: 18,
        },
      ],
      amountPaid: 1_652_000,
      token: "tok_akwa0037demo",
    }),
    buildSeedInvoice({
      id: "inv-008",
      number: "FAC-2026-0036",
      status: "cancelled",
      issueDate: "2026-10-28",
      dueDate: "2026-11-28",
      client: clients[3],
      items: [
        {
          description: "Audit SEO & performance web",
          quantity: 1,
          unitPrice: 250_000,
          taxRate: 18,
        },
      ],
      cancellationReason: "Prestation reportée au premier trimestre 2027.",
      token: "tok_cancel0036demo",
    }),
    buildSeedInvoice({
      id: "inv-009",
      number: "FAC-2026-0035",
      status: "paid",
      issueDate: "2026-09-18",
      dueDate: "2026-10-18",
      client: clients[0],
      items: [
        {
          description: "Refonte portail fournisseurs & automatisation",
          quantity: 1,
          unitPrice: 1_500_000,
          taxRate: 18,
        },
      ],
      amountPaid: 1_770_000,
      token: "tok_seme0035demo",
    }),
    buildSeedInvoice({
      id: "inv-010",
      number: "FAC-2026-0034",
      status: "paid",
      issueDate: "2026-08-14",
      dueDate: "2026-09-14",
      client: clients[1],
      items: [
        {
          productId: "prod-2",
          description: "Développement site vitrine Next.js",
          quantity: 1,
          unitPrice: 750_000,
          taxRate: 18,
        },
      ],
      amountPaid: 885_000,
      token: "tok_teranga0034demo",
    }),
    buildSeedInvoice({
      id: "inv-011",
      number: "FAC-2026-0033",
      status: "partial",
      issueDate: "2026-07-21",
      dueDate: "2026-08-21",
      client: clients[4],
      items: [
        {
          description: "Application interne suivi installations solaires",
          quantity: 1,
          unitPrice: 1_100_000,
          taxRate: 18,
        },
      ],
      amountPaid: 900_000,
      token: "tok_soleil0033demo",
    }),
    buildSeedInvoice({
      id: "inv-012",
      number: "FAC-2026-0032",
      status: "paid",
      issueDate: "2026-06-11",
      dueDate: "2026-07-11",
      client: clients[2],
      items: [
        {
          productId: "prod-1",
          description: "Identité visuelle complète",
          quantity: 1,
          unitPrice: 450_000,
          taxRate: 18,
        },
      ],
      amountPaid: 531_000,
      token: "tok_lagune0032demo",
    }),
  ];

  const payments: Payment[] = [
    {
      id: "pay-1",
      invoiceId: "inv-002",
      invoiceNumber: "FAC-2026-0041",
      clientName: clients[1].name,
      amount: 700_000,
      paidOn: "2026-11-19",
      method: "wave",
      reference: "WV-88392019",
      note: "Acompte de 50 % au démarrage.",
      createdAt: "2026-11-19T14:20:00Z",
    },
    {
      id: "pay-2",
      invoiceId: "inv-003",
      invoiceNumber: "FAC-2026-0040",
      clientName: clients[2].name,
      amount: 590_000,
      paidOn: "2026-11-14",
      method: "orange_money",
      reference: "OM-CI-441029",
      note: "Règlement intégral.",
      createdAt: "2026-11-14T11:05:00Z",
    },
    {
      id: "pay-3",
      invoiceId: "inv-006",
      invoiceNumber: "FAC-2026-0038",
      clientName: clients[5].name,
      amount: 500_000,
      paidOn: "2026-10-18",
      method: "mtn_momo",
      reference: "MOMO-BJ-99021",
      note: "Premier versement.",
      createdAt: "2026-10-18T16:10:00Z",
    },
    {
      id: "pay-4",
      invoiceId: "inv-007",
      invoiceNumber: "FAC-2026-0037",
      clientName: clients[6].name,
      amount: 1_652_000,
      paidOn: "2026-11-09",
      method: "bank_transfer",
      reference: "VIR-2026-8812",
      note: "Virement reçu sur compte BOA.",
      createdAt: "2026-11-09T09:30:00Z",
    },
  ];

  return {
    organization: org,
    clients,
    products,
    invoices,
    payments,
    counterYear: 2026,
    lastNumber: 42,
  };
}

const STORE_VERSION = 2;

const globalForStore = globalThis as unknown as {
  __faktoroStore?: FaktoroMemoryStore & { version?: number };
};

function getStore(): FaktoroMemoryStore {
  if (
    !globalForStore.__faktoroStore ||
    globalForStore.__faktoroStore.version !== STORE_VERSION
  ) {
    globalForStore.__faktoroStore = {
      ...createInitialStore(),
      version: STORE_VERSION,
    };
  }
  return globalForStore.__faktoroStore;
}

export function getOrganization(): Organization {
  return getStore().organization;
}

export function getNextInvoiceNumberPreview(): string {
  const store = getStore();
  const next = String(store.lastNumber + 1).padStart(4, "0");
  return `${store.organization.invoicePrefix}-${store.counterYear}-${next}`;
}

export function listClients(includeArchived = false): Client[] {
  const store = getStore();
  return store.clients
    .filter((c) => includeArchived || !c.archivedAt)
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export function getClientById(id: string): Client | undefined {
  return getStore().clients.find((c) => c.id === id);
}

export function listProducts(includeArchived = false): Product[] {
  const store = getStore();
  return store.products
    .filter((p) => includeArchived || !p.archivedAt)
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export function listInvoices(): Invoice[] {
  return [...getStore().invoices].sort((a, b) =>
    b.issueDate.localeCompare(a.issueDate) ||
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function getInvoiceById(id: string): Invoice | undefined {
  return getStore().invoices.find((inv) => inv.id === id);
}

export function getInvoiceByPublicToken(token: string): Invoice | undefined {
  return getStore().invoices.find(
    (inv) =>
      inv.publicToken === token &&
      inv.publicLinkEnabled &&
      inv.status !== "draft"
  );
}

export function listPayments(): Payment[] {
  return [...getStore().payments].sort((a, b) =>
    b.paidOn.localeCompare(a.paidOn) || b.createdAt.localeCompare(a.createdAt)
  );
}

export function getPaymentsForInvoice(invoiceId: string): Payment[] {
  return listPayments().filter((p) => p.invoiceId === invoiceId);
}

export function getDashboardSummary() {
  const store = getStore();
  const invoices = listInvoices();
  const todayIso = getTodayIsoInTimezone(store.organization.timezone);

  const active = invoices.filter((i) => i.status !== "cancelled");
  const issued = active.filter((i) => i.status !== "draft");

  const totalCount = invoices.length;
  const draftCount = invoices.filter((i) => i.status === "draft").length;
  const billedAmount = issued.reduce((sum, i) => sum + i.total, 0);
  const paidAmount = issued.reduce((sum, i) => sum + i.amountPaid, 0);
  const pendingAmount = issued.reduce(
    (sum, i) => sum + Math.max(0, i.total - i.amountPaid),
    0
  );

  let overdueCount = 0;
  let overdueAmount = 0;
  let pendingBadgeCount = 0;

  for (const inv of issued) {
    const display = getInvoiceDisplayStatus({
      status: inv.status,
      dueDate: inv.dueDate,
      timezone: store.organization.timezone,
      todayIso,
    });
    if (display === "overdue") {
      overdueCount += 1;
      overdueAmount += Math.max(0, inv.total - inv.amountPaid);
    }
    if (display === "overdue" || display === "sent" || display === "partial") {
      pendingBadgeCount += 1;
    }
  }

  return {
    organization: store.organization,
    invoices,
    todayIso,
    stats: {
      totalCount,
      draftCount,
      billedAmount,
      paidAmount,
      pendingAmount,
      overdueCount,
      overdueAmount,
      pendingBadgeCount,
    },
  };
}

export function saveDraftInvoice(input: {
  invoiceId?: string;
  replacesInvoiceId?: string | null;
  clientId: string;
  issueDate: string;
  dueDate: string;
  discountType: DiscountType;
  discountValue: number;
  notes: string;
  terms: string;
  items: Array<{
    productId?: string | null;
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }>;
}): Invoice {
  const store = getStore();
  const client = store.clients.find((c) => c.id === input.clientId);
  if (!client) {
    throw new Error("Client introuvable.");
  }

  const calc = calculateInvoiceTotals({
    items: input.items,
    discountType: input.discountType,
    discountValue: input.discountValue,
    amountPaid: 0,
  });

  const now = new Date().toISOString();

  if (input.invoiceId) {
    const existing = store.invoices.find((i) => i.id === input.invoiceId);
    if (!existing) throw new Error("Facture introuvable.");
    if (existing.status !== "draft") {
      throw new Error(
        "Une facture émise est immuable et ne peut plus être modifiée."
      );
    }

    existing.clientId = client.id;
    existing.clientSnapshot = makeClientSnapshot(client);
    existing.orgSnapshot = makeOrgSnapshot(store.organization);
    existing.issueDate = input.issueDate;
    existing.dueDate = input.dueDate;
    existing.discountType = input.discountType;
    existing.discountValue = input.discountValue;
    existing.subtotal = calc.subtotal;
    existing.discountAmount = calc.discountAmount;
    existing.taxAmount = calc.taxAmount;
    existing.total = calc.total;
    existing.notes = input.notes;
    existing.terms = input.terms;
    existing.items = input.items.map((item, idx) => ({
      id: `${existing.id}-item-${idx + 1}-${Date.now()}`,
      productId: item.productId ?? null,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      taxRate: item.taxRate,
      lineSubtotal: calc.lines[idx].lineSubtotal,
    }));
    existing.events.push({
      id: `evt-${Date.now()}`,
      type: "draft_updated",
      label: "Brouillon mis à jour",
      createdAt: now,
    });
    return existing;
  }

  const newId = `inv-${Date.now()}`;
  const replacedTarget = input.replacesInvoiceId
    ? store.invoices.find((i) => i.id === input.replacesInvoiceId)
    : undefined;

  const created: Invoice = {
    id: newId,
    number: null,
    status: "draft",
    issueDate: input.issueDate,
    dueDate: input.dueDate,
    currency: store.organization.currency,
    clientId: client.id,
    clientSnapshot: makeClientSnapshot(client),
    orgSnapshot: makeOrgSnapshot(store.organization),
    items: input.items.map((item, idx) => ({
      id: `${newId}-item-${idx + 1}`,
      productId: item.productId ?? null,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      taxRate: item.taxRate,
      lineSubtotal: calc.lines[idx].lineSubtotal,
    })),
    discountType: input.discountType,
    discountValue: input.discountValue,
    subtotal: calc.subtotal,
    discountAmount: calc.discountAmount,
    taxAmount: calc.taxAmount,
    total: calc.total,
    amountPaid: 0,
    notes: input.notes,
    terms: input.terms,
    replacesInvoiceId: replacedTarget ? replacedTarget.id : null,
    replacesInvoiceNumber: replacedTarget ? replacedTarget.number : null,
    replacedByInvoiceId: null,
    replacedByInvoiceNumber: null,
    cancellationReason: null,
    publicToken: null,
    publicLinkEnabled: false,
    issuedAt: null,
    paidAt: null,
    cancelledAt: null,
    events: [
      {
        id: `evt-${Date.now()}`,
        type: "created",
        label: replacedTarget
          ? `Brouillon de remplacement créé (pour ${replacedTarget.number})`
          : "Brouillon créé",
        createdAt: now,
      },
    ],
    createdAt: now,
  };

  store.invoices.unshift(created);
  return created;
}

/**
 * Chemin unique d'émission d'une facture (point d'extension futur pour e-MECeF).
 */
export function issueInvoiceInStore(invoiceId: string): Invoice {
  const store = getStore();
  const invoice = store.invoices.find((i) => i.id === invoiceId);
  if (!invoice) throw new Error("Facture introuvable.");
  if (invoice.status !== "draft") {
    throw new Error("Cette facture a déjà été émise.");
  }
  if (invoice.items.length === 0 || invoice.total <= 0) {
    throw new Error(
      "Impossible d'émettre une facture dont le total est nul."
    );
  }

  const client = store.clients.find((c) => c.id === invoice.clientId);
  if (!client) throw new Error("Client introuvable.");

  const now = new Date().toISOString();

  // Gestion du remplacement (annuler et remplacer)
  let transferredPaid = 0;
  if (invoice.replacesInvoiceId) {
    const original = store.invoices.find(
      (i) => i.id === invoice.replacesInvoiceId
    );
    if (!original || original.status === "draft" || original.status === "cancelled") {
      throw new Error("La facture d'origine ne peut pas être remplacée.");
    }
    if (original.amountPaid > invoice.total) {
      throw new Error(
        "Le montant déjà encaissé dépasse le nouveau total. Un avoir sera nécessaire."
      );
    }
    transferredPaid = original.amountPaid;
  }

  store.lastNumber += 1;
  const seq = String(store.lastNumber).padStart(4, "0");
  const assignedNumber = `${store.organization.invoicePrefix}-${store.counterYear}-${seq}`;

  invoice.number = assignedNumber;
  invoice.clientSnapshot = makeClientSnapshot(client);
  invoice.orgSnapshot = makeOrgSnapshot(store.organization);
  invoice.publicToken = makeToken();
  invoice.publicLinkEnabled = true;
  invoice.issuedAt = now;

  if (invoice.replacesInvoiceId) {
    const original = store.invoices.find(
      (i) => i.id === invoice.replacesInvoiceId
    )!;
    original.status = "cancelled";
    original.cancelledAt = now;
    original.cancellationReason = `Annulée et remplacée par ${assignedNumber}`;
    original.replacedByInvoiceId = invoice.id;
    original.replacedByInvoiceNumber = assignedNumber;
    original.publicLinkEnabled = false;
    original.events.push({
      id: `evt-orig-${Date.now()}`,
      type: "replaced",
      label: `Remplacée par ${assignedNumber}`,
      createdAt: now,
    });

    // Transfert des paiements de l'originale vers la nouvelle
    for (const p of store.payments) {
      if (p.invoiceId === original.id) {
        p.invoiceId = invoice.id;
        p.invoiceNumber = assignedNumber;
      }
    }
    invoice.amountPaid = transferredPaid;
    original.amountPaid = 0;
  }

  if (invoice.amountPaid >= invoice.total) {
    invoice.status = "paid";
    invoice.paidAt = now;
  } else if (invoice.amountPaid > 0) {
    invoice.status = "partial";
  } else {
    invoice.status = "sent";
  }

  invoice.events.push({
    id: `evt-iss-${Date.now()}`,
    type: "issued",
    label: `Facture émise sous le n° ${assignedNumber}`,
    createdAt: now,
  });

  return invoice;
}

export function deleteDraftInvoiceInStore(invoiceId: string): void {
  const store = getStore();
  const idx = store.invoices.findIndex((i) => i.id === invoiceId);
  if (idx === -1) throw new Error("Facture introuvable.");
  if (store.invoices[idx].status !== "draft") {
    throw new Error("Seuls les brouillons peuvent être supprimés.");
  }
  store.invoices.splice(idx, 1);
}

export function cancelInvoiceInStore(
  invoiceId: string,
  reason: string
): Invoice {
  const store = getStore();
  const invoice = store.invoices.find((i) => i.id === invoiceId);
  if (!invoice) throw new Error("Facture introuvable.");
  if (invoice.status === "draft" || invoice.status === "cancelled") {
    throw new Error("Cette facture ne peut pas être annulée.");
  }
  if (invoice.amountPaid > 0) {
    throw new Error(
      "Impossible d'annuler directement une facture ayant déjà des paiements. Utilisez « Annuler et remplacer »."
    );
  }
  if (!reason.trim()) {
    throw new Error("Un motif d'annulation est obligatoire.");
  }

  const now = new Date().toISOString();
  invoice.status = "cancelled";
  invoice.cancellationReason = reason.trim();
  invoice.cancelledAt = now;
  invoice.publicLinkEnabled = false;
  invoice.events.push({
    id: `evt-${Date.now()}`,
    type: "cancelled",
    label: `Facture annulée (${reason.trim()})`,
    createdAt: now,
  });
  return invoice;
}

export function duplicateInvoiceInStore(
  invoiceId: string,
  asReplacement: boolean
): Invoice {
  const store = getStore();
  const source = store.invoices.find((i) => i.id === invoiceId);
  if (!source) throw new Error("Facture introuvable.");

  const todayIso = getTodayIsoInTimezone(store.organization.timezone);
  const dueDateObj = new Date(`${todayIso}T00:00:00Z`);
  dueDateObj.setUTCDate(
    dueDateObj.getUTCDate() + store.organization.defaultPaymentTermsDays
  );
  const dueIso = dueDateObj.toISOString().slice(0, 10);

  return saveDraftInvoice({
    replacesInvoiceId: asReplacement ? source.id : null,
    clientId: source.clientId,
    issueDate: todayIso,
    dueDate: dueIso,
    discountType: source.discountType,
    discountValue: source.discountValue,
    notes: source.notes,
    terms: source.terms,
    items: source.items.map((item) => ({
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      taxRate: item.taxRate,
    })),
  });
}

export function recordPaymentInStore(input: {
  invoiceId: string;
  amount: number;
  paidOn: string;
  method: PaymentMethod;
  reference: string;
  note: string;
}): Payment {
  const store = getStore();
  const invoice = store.invoices.find((i) => i.id === input.invoiceId);
  if (!invoice) throw new Error("Facture introuvable.");
  if (invoice.status === "draft" || invoice.status === "cancelled") {
    throw new Error(
      "Impossible d'enregistrer un paiement sur un brouillon ou une facture annulée."
    );
  }
  const remaining = invoice.total - invoice.amountPaid;
  if (input.amount <= 0) {
    throw new Error("Le montant doit être positif.");
  }
  if (input.amount > remaining) {
    throw new Error(
      `Le montant dépasse le reste dû (${remaining} FCFA).`
    );
  }

  const now = new Date().toISOString();
  const payment: Payment = {
    id: `pay-${Date.now()}`,
    invoiceId: invoice.id,
    invoiceNumber: invoice.number ?? "Brouillon",
    clientName: invoice.clientSnapshot.name,
    amount: input.amount,
    paidOn: input.paidOn,
    method: input.method,
    reference: input.reference,
    note: input.note,
    createdAt: now,
  };

  store.payments.unshift(payment);
  invoice.amountPaid += input.amount;
  if (invoice.amountPaid >= invoice.total) {
    invoice.status = "paid";
    invoice.paidAt = now;
  } else {
    invoice.status = "partial";
  }

  invoice.events.push({
    id: `evt-${Date.now()}`,
    type: "payment_recorded",
    label: `Paiement de ${input.amount} FCFA enregistré`,
    createdAt: now,
  });

  return payment;
}

export function deletePaymentInStore(paymentId: string): void {
  const store = getStore();
  const idx = store.payments.findIndex((p) => p.id === paymentId);
  if (idx === -1) throw new Error("Paiement introuvable.");
  const payment = store.payments[idx];
  const invoice = store.invoices.find((i) => i.id === payment.invoiceId);
  store.payments.splice(idx, 1);

  if (invoice && invoice.status !== "cancelled" && invoice.status !== "draft") {
    invoice.amountPaid = Math.max(0, invoice.amountPaid - payment.amount);
    if (invoice.amountPaid === 0) {
      invoice.status = "sent";
      invoice.paidAt = null;
    } else if (invoice.amountPaid < invoice.total) {
      invoice.status = "partial";
      invoice.paidAt = null;
    }
    invoice.events.push({
      id: `evt-${Date.now()}`,
      type: "payment_deleted",
      label: `Paiement de ${payment.amount} FCFA supprimé`,
      createdAt: new Date().toISOString(),
    });
  }
}

export function changeInvoiceStatusInStore(
  invoiceId: string,
  targetStatus: "sent" | "paid"
): Invoice {
  const store = getStore();
  let invoice = store.invoices.find((i) => i.id === invoiceId);
  if (!invoice) throw new Error("Facture introuvable.");
  if (invoice.status === "cancelled") {
    throw new Error(
      "Une facture annulée ne peut plus changer de statut. Utilisez « Dupliquer » pour créer une nouvelle facture."
    );
  }

  if (invoice.status === "draft") {
    invoice = issueInvoiceInStore(invoiceId);
  }

  const now = new Date().toISOString();
  const todayIso = now.slice(0, 10);

  if (targetStatus === "paid") {
    const remaining = Math.max(0, invoice.total - invoice.amountPaid);
    if (remaining > 0) {
      recordPaymentInStore({
        invoiceId: invoice.id,
        amount: remaining,
        paidOn: todayIso,
        method: "other",
        reference: "",
        note: "Marquée comme payée",
      });
    } else if (invoice.status !== "paid") {
      invoice.status = "paid";
      invoice.paidAt = now;
      invoice.events.push({
        id: `evt-${Date.now()}`,
        type: "status_changed",
        label: "Statut passé à Payée",
        createdAt: now,
      });
    }
    return invoice;
  }

  // targetStatus === "sent"
  const hadPayments =
    invoice.amountPaid > 0 ||
    store.payments.some((p) => p.invoiceId === invoice.id);
  const wasSent = invoice.status === "sent" && !hadPayments;

  store.payments = store.payments.filter((p) => p.invoiceId !== invoice.id);
  invoice.amountPaid = 0;
  invoice.paidAt = null;
  invoice.status = "sent";

  if (!wasSent) {
    invoice.events.push({
      id: `evt-${Date.now()}`,
      type: "status_changed",
      label: hadPayments
        ? "Statut passé à Envoyée (paiements réinitialisés)"
        : "Statut passé à Envoyée",
      createdAt: now,
    });
  }

  return invoice;
}

export function setPublicLinkInStore(
  invoiceId: string,
  enabled: boolean
): Invoice {
  const store = getStore();
  const invoice = store.invoices.find((i) => i.id === invoiceId);
  if (!invoice || invoice.status === "draft") {
    throw new Error("Action impossible sur un brouillon.");
  }
  invoice.publicLinkEnabled = enabled;
  if (enabled && !invoice.publicToken) {
    invoice.publicToken = makeToken();
  }
  invoice.events.push({
    id: `evt-${Date.now()}`,
    type: enabled ? "link_enabled" : "link_disabled",
    label: enabled ? "Lien public activé" : "Lien public désactivé",
    createdAt: new Date().toISOString(),
  });
  return invoice;
}

export function rotatePublicTokenInStore(invoiceId: string): Invoice {
  const store = getStore();
  const invoice = store.invoices.find((i) => i.id === invoiceId);
  if (!invoice || invoice.status === "draft") {
    throw new Error("Action impossible sur un brouillon.");
  }
  invoice.publicToken = makeToken();
  invoice.publicLinkEnabled = true;
  invoice.events.push({
    id: `evt-${Date.now()}`,
    type: "link_rotated",
    label: "Lien public régénéré (l'ancien lien est révoqué)",
    createdAt: new Date().toISOString(),
  });
  return invoice;
}

export function upsertClientInStore(
  input: Omit<Client, "id" | "archivedAt" | "createdAt"> & { id?: string }
): Client {
  const store = getStore();
  if (input.id) {
    const existing = store.clients.find((c) => c.id === input.id);
    if (!existing) throw new Error("Client introuvable.");
    Object.assign(existing, {
      name: input.name,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      address: input.address,
      city: input.city,
      countryCode: input.countryCode,
      taxId: input.taxId,
      notes: input.notes,
    });
    return existing;
  }

  const created: Client = {
    id: `cli-${Date.now()}`,
    name: input.name,
    contactName: input.contactName,
    email: input.email,
    phone: input.phone,
    address: input.address,
    city: input.city,
    countryCode: input.countryCode,
    taxId: input.taxId,
    notes: input.notes,
    archivedAt: null,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  store.clients.push(created);
  return created;
}

export function archiveClientInStore(clientId: string): { archived: boolean } {
  const store = getStore();
  const idx = store.clients.findIndex((c) => c.id === clientId);
  if (idx === -1) throw new Error("Client introuvable.");
  const hasIssuedInvoices = store.invoices.some(
    (inv) => inv.clientId === clientId && inv.status !== "draft"
  );
  if (hasIssuedInvoices) {
    store.clients[idx].archivedAt = new Date().toISOString();
    return { archived: true };
  }
  store.clients.splice(idx, 1);
  return { archived: false };
}

export function upsertProductInStore(
  input: Omit<Product, "id" | "archivedAt"> & { id?: string }
): Product {
  const store = getStore();
  if (input.id) {
    const existing = store.products.find((p) => p.id === input.id);
    if (!existing) throw new Error("Produit introuvable.");
    Object.assign(existing, {
      name: input.name,
      description: input.description,
      unit: input.unit,
      unitPrice: input.unitPrice,
      taxRate: input.taxRate,
    });
    return existing;
  }
  const created: Product = {
    id: `prod-${Date.now()}`,
    name: input.name,
    description: input.description,
    unit: input.unit,
    unitPrice: input.unitPrice,
    taxRate: input.taxRate,
    archivedAt: null,
  };
  store.products.push(created);
  return created;
}

export function archiveProductInStore(productId: string): void {
  const store = getStore();
  const idx = store.products.findIndex((p) => p.id === productId);
  if (idx !== -1) {
    store.products[idx].archivedAt = new Date().toISOString();
  }
}

export function updateOrganizationInStore(
  patch: Partial<Organization>
): Organization {
  const store = getStore();
  const nextCountry = patch.countryCode
    ? COUNTRIES[patch.countryCode]
    : COUNTRIES[store.organization.countryCode];

  store.organization = {
    ...store.organization,
    ...patch,
    currency: nextCountry.currency,
    timezone: nextCountry.timezone,
  };
  return store.organization;
}
