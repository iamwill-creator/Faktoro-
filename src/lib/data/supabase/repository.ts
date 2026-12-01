import { cache } from "react";
import { redirect } from "next/navigation";
import {
  COUNTRIES,
  type CountryCode,
  type CurrencyCode,
} from "@/config/countries";
import type {
  Client,
  ClientSnapshot,
  Invoice,
  InvoiceEvent,
  InvoiceItem,
  Organization,
  OrganizationSnapshot,
  Payment,
  PaymentDetails,
  PaymentMethod,
  Product,
} from "@/lib/data/types";
import type { DiscountType } from "@/lib/invoice/calculations";
import {
  getInvoiceDisplayStatus,
  getTodayIsoInTimezone,
  type InvoiceStoredStatus,
} from "@/lib/invoice/status";
import { createClient } from "@/lib/supabase/server";
import type { Database, Json } from "@/types/database";

type OrgRow = Omit<
  Database["public"]["Tables"]["organizations"]["Row"],
  "build_org_snapshot"
>;
type ClientRow = Omit<
  Database["public"]["Tables"]["clients"]["Row"],
  "build_client_snapshot"
>;
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type InvoiceRow = Database["public"]["Tables"]["invoices"]["Row"];
type InvoiceItemRow = Database["public"]["Tables"]["invoice_items"]["Row"];
type InvoiceEventRow = Database["public"]["Tables"]["invoice_events"]["Row"];
type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];

const EMPTY_PAYMENT_DETAILS: PaymentDetails = {
  bankName: "",
  accountNumber: "",
  wavePhone: "",
  orangeMoneyPhone: "",
  mtnMomoPhone: "",
  moovMoneyPhone: "",
};

function computeInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "FK";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function parsePaymentDetails(raw: Json | null): PaymentDetails {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...EMPTY_PAYMENT_DETAILS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    bankName: typeof obj.bankName === "string" ? obj.bankName : "",
    accountNumber:
      typeof obj.accountNumber === "string" ? obj.accountNumber : "",
    wavePhone: typeof obj.wavePhone === "string" ? obj.wavePhone : "",
    orangeMoneyPhone:
      typeof obj.orangeMoneyPhone === "string" ? obj.orangeMoneyPhone : "",
    mtnMomoPhone: typeof obj.mtnMomoPhone === "string" ? obj.mtnMomoPhone : "",
    moovMoneyPhone:
      typeof obj.moovMoneyPhone === "string" ? obj.moovMoneyPhone : "",
  };
}

function mapOrganization(
  row: OrgRow,
  ownerName: string,
  ownerEmail: string
): Organization {
  const countryCode = (
    row.country_code in COUNTRIES ? row.country_code : "BJ"
  ) as CountryCode;
  return {
    id: row.id,
    name: row.name,
    legalName: row.legal_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    countryCode,
    timezone: row.timezone,
    currency: row.currency as CurrencyCode,
    taxId: row.tax_id,
    rccm: row.rccm,
    logoDataUrl: row.logo_url,
    defaultTaxRate: Number(row.default_tax_rate),
    invoicePrefix: row.invoice_prefix,
    defaultPaymentTermsDays: row.default_payment_terms_days,
    defaultNotes: row.default_notes,
    defaultTerms: row.default_terms,
    paymentDetails: parsePaymentDetails(row.payment_details),
    signatureName: row.signature_name,
    ownerName: ownerName || row.signature_name || row.name,
    ownerEmail: ownerEmail || row.email,
    ownerInitials: computeInitials(
      ownerName || row.signature_name || row.name,
      ownerEmail || row.email
    ),
  };
}

function mapClient(row: ClientRow): Client {
  const countryCode = (
    row.country_code in COUNTRIES ? row.country_code : "BJ"
  ) as CountryCode;
  return {
    id: row.id,
    name: row.name,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    countryCode,
    taxId: row.tax_id,
    notes: row.notes,
    archivedAt: row.archived_at,
    createdAt: row.created_at.slice(0, 10),
  };
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    unit: row.unit,
    unitPrice: Number(row.unit_price),
    taxRate: Number(row.tax_rate),
    archivedAt: row.archived_at,
  };
}

function mapInvoiceItem(row: InvoiceItemRow): InvoiceItem {
  return {
    id: row.id,
    productId: row.product_id,
    description: row.description,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    taxRate: Number(row.tax_rate),
    lineSubtotal: Number(row.line_subtotal),
  };
}

function mapInvoiceEvent(row: InvoiceEventRow): InvoiceEvent {
  return {
    id: row.id,
    type: row.type as InvoiceEvent["type"],
    label: row.label,
    createdAt: row.created_at,
  };
}

function mapInvoice(
  row: InvoiceRow & {
    invoice_items?: InvoiceItemRow[];
    invoice_events?: InvoiceEventRow[];
  }
): Invoice {
  const items = [...(row.invoice_items ?? [])]
    .sort((a, b) => a.position - b.position)
    .map(mapInvoiceItem);
  const events = [...(row.invoice_events ?? [])]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(mapInvoiceEvent);

  return {
    id: row.id,
    number: row.number,
    status: row.status as InvoiceStoredStatus,
    issueDate: row.issue_date,
    dueDate: row.due_date,
    currency: row.currency as CurrencyCode,
    clientId: row.client_id,
    clientSnapshot: (row.client_snapshot ?? {}) as unknown as ClientSnapshot,
    orgSnapshot: (row.org_snapshot ?? {}) as unknown as OrganizationSnapshot,
    items,
    discountType: row.discount_type as DiscountType,
    discountValue: Number(row.discount_value),
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount),
    taxAmount: Number(row.tax_amount),
    total: Number(row.total),
    amountPaid: Number(row.amount_paid),
    notes: row.notes,
    terms: row.terms,
    replacesInvoiceId: row.replaces_invoice_id,
    replacesInvoiceNumber: row.replaces_invoice_number,
    replacedByInvoiceId: row.replaced_by_invoice_id,
    replacedByInvoiceNumber: row.replaced_by_invoice_number,
    cancellationReason: row.cancellation_reason,
    publicToken: row.public_token,
    publicLinkEnabled: row.public_link_enabled,
    issuedAt: row.issued_at,
    paidAt: row.paid_at,
    cancelledAt: row.cancelled_at,
    events,
    createdAt: row.created_at,
  };
}

export const getCurrentContext = cache(async function getCurrentContext() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const user = session?.user;
  if (!user) {
    redirect("/connexion");
  }

  const [
    { data: membership, error: membershipError },
    { data: profile },
  ] = await Promise.all([
    supabase
      .from("memberships")
      .select("org_id, organizations(*)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("full_name, email, phone")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  if (membershipError) {
    redirect("/connexion");
  }

  const rawOrg = membership?.organizations;
  const orgRow = (Array.isArray(rawOrg) ? rawOrg[0] : rawOrg) as OrgRow | null;

  if (!membership?.org_id || !orgRow) {
    redirect("/bienvenue");
  }

  const ownerName = profile?.full_name || user.email?.split("@")[0] || "";
  const ownerEmail = profile?.email || user.email || "";

  return {
    supabase,
    user,
    profile: {
      fullName: ownerName,
      email: ownerEmail,
      phone: profile?.phone || "",
    },
    orgId: orgRow.id,
    organization: mapOrganization(orgRow, ownerName, ownerEmail),
  };
});

export const getOrganization = cache(async function getOrganization(): Promise<Organization> {
  const { organization } = await getCurrentContext();
  return organization;
});

export const getNextInvoiceNumberPreview = cache(
  async function getNextInvoiceNumberPreview(): Promise<string> {
    const { supabase, orgId } = await getCurrentContext();
    const { data } = await supabase.rpc("get_next_invoice_number_preview", {
      p_org_id: orgId,
    });
    return data ?? `FAC-${new Date().getFullYear()}-0001`;
  }
);

export const listClients = cache(async function listClients(
  includeArchived = false
): Promise<Client[]> {
  const { supabase, orgId } = await getCurrentContext();
  let query = supabase
    .from("clients")
    .select("*")
    .eq("org_id", orgId)
    .order("name", { ascending: true });

  if (!includeArchived) {
    query = query.is("archived_at", null);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapClient);
});

export async function getClientById(id: string): Promise<Client | undefined> {
  const { supabase, orgId } = await getCurrentContext();
  const { data } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .eq("org_id", orgId)
    .maybeSingle();
  return data ? mapClient(data) : undefined;
}

export const listProducts = cache(async function listProducts(
  includeArchived = false
): Promise<Product[]> {
  const { supabase, orgId } = await getCurrentContext();
  let query = supabase
    .from("products")
    .select("*")
    .eq("org_id", orgId)
    .order("name", { ascending: true });

  if (!includeArchived) {
    query = query.is("archived_at", null);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProduct);
});

export const listInvoices = cache(async function listInvoices(): Promise<
  Invoice[]
> {
  const { supabase, orgId } = await getCurrentContext();
  const { data, error } = await supabase
    .from("invoices")
    .select("*, invoice_items(*), invoice_events(*)")
    .eq("org_id", orgId)
    .order("issue_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) =>
    mapInvoice(
      row as InvoiceRow & {
        invoice_items?: InvoiceItemRow[];
        invoice_events?: InvoiceEventRow[];
      }
    )
  );
});

export async function getInvoiceById(id: string): Promise<Invoice | undefined> {
  const { supabase, orgId } = await getCurrentContext();
  const { data } = await supabase
    .from("invoices")
    .select("*, invoice_items(*), invoice_events(*)")
    .eq("id", id)
    .eq("org_id", orgId)
    .maybeSingle();

  if (!data) return undefined;
  return mapInvoice(
    data as InvoiceRow & {
      invoice_items?: InvoiceItemRow[];
      invoice_events?: InvoiceEventRow[];
    }
  );
}

export async function getPublicInvoiceByToken(
  token: string
): Promise<{ invoice: Invoice; timezone: string } | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_invoice", {
    p_token: token,
  });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) {
    return undefined;
  }
  const obj = data as Record<string, unknown>;
  if (!obj.invoice) return undefined;
  return {
    invoice: obj.invoice as Invoice,
    timezone:
      typeof obj.timezone === "string" ? obj.timezone : "Africa/Porto-Novo",
  };
}

export const listPayments = cache(async function listPayments(): Promise<
  Payment[]
> {
  const { supabase, orgId } = await getCurrentContext();
  const { data, error } = await supabase
    .from("payments")
    .select("*, invoices(number, client_snapshot)")
    .eq("org_id", orgId)
    .order("paid_on", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const r = row as PaymentRow & {
      invoices: { number: string | null; client_snapshot: Json } | null;
    };
    const clientSnap = (r.invoices?.client_snapshot ??
      {}) as unknown as Partial<ClientSnapshot>;
    return {
      id: r.id,
      invoiceId: r.invoice_id,
      invoiceNumber: r.invoices?.number ?? "Brouillon",
      clientName: clientSnap.name ?? "Client",
      amount: Number(r.amount),
      paidOn: r.paid_on,
      method: r.method as PaymentMethod,
      reference: r.reference,
      note: r.note,
      createdAt: r.created_at,
    };
  });
});

export const getShellSummary = cache(async function getShellSummary() {
  const { supabase, orgId, organization } = await getCurrentContext();
  const todayIso = getTodayIsoInTimezone(organization.timezone);

  const { data } = await supabase
    .from("invoices")
    .select(
      "id, number, status, issue_date, due_date, currency, client_id, client_snapshot, org_snapshot, discount_type, discount_value, subtotal, discount_amount, tax_amount, total, amount_paid, notes, terms, replaces_invoice_id, replaces_invoice_number, replaced_by_invoice_id, replaced_by_invoice_number, cancellation_reason, public_token, public_link_enabled, issued_at, paid_at, cancelled_at, created_at"
    )
    .eq("org_id", orgId)
    .order("issue_date", { ascending: false })
    .order("created_at", { ascending: false });

  const invoices = (data ?? []).map((row) => mapInvoice(row as InvoiceRow));

  let pendingBadgeCount = 0;
  for (const inv of invoices) {
    if (inv.status === "cancelled" || inv.status === "draft") continue;
    const display = getInvoiceDisplayStatus({
      status: inv.status,
      dueDate: inv.dueDate,
      timezone: organization.timezone,
      todayIso,
    });
    if (display === "overdue" || display === "sent" || display === "partial") {
      pendingBadgeCount += 1;
    }
  }

  return {
    organization,
    invoices,
    todayIso,
    pendingBadgeCount,
  };
});

export async function getPaymentsForInvoice(
  invoiceId: string
): Promise<Payment[]> {
  const all = await listPayments();
  return all.filter((p) => p.invoiceId === invoiceId);
}

export const getDashboardSummary = cache(async function getDashboardSummary() {
  const { organization } = await getCurrentContext();
  const invoices = await listInvoices();
  const todayIso = getTodayIsoInTimezone(organization.timezone);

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
      timezone: organization.timezone,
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
    organization,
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
});

// ====================================================
// MUTATIONS SUPABASE (appelées par les Server Actions)
// ====================================================

export async function saveDraftInvoiceDb(input: {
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
}): Promise<{ id: string; number: string | null }> {
  const { supabase, orgId } = await getCurrentContext();

  if (input.invoiceId) {
    const { error: delErr } = await supabase
      .from("invoice_items")
      .delete()
      .eq("invoice_id", input.invoiceId);
    if (delErr) throw new Error(delErr.message);
  }

  const { data: invoiceId, error } = await supabase.rpc("save_invoice", {
    p_org_id: orgId,
    p_client_id: input.clientId,
    p_issue_date: input.issueDate,
    p_due_date: input.dueDate,
    p_discount_type: input.discountType,
    p_discount_value: input.discountValue,
    p_notes: input.notes,
    p_terms: input.terms,
    p_items: input.items as unknown as Json,
    p_invoice_id: input.invoiceId ?? undefined,
    p_replaces_invoice_id: input.replacesInvoiceId ?? undefined,
  });

  if (error || !invoiceId) {
    throw new Error(error?.message ?? "Impossible d'enregistrer le brouillon.");
  }

  return { id: invoiceId, number: null };
}

export async function issueInvoiceDb(
  invoiceId: string
): Promise<{ id: string; number: string | null }> {
  const { supabase } = await getCurrentContext();
  const { data, error } = await supabase.rpc("issue_invoice", {
    p_invoice_id: invoiceId,
  });
  if (error || !data || data.length === 0) {
    throw new Error(error?.message ?? "Émission impossible.");
  }
  return { id: data[0].id, number: data[0].number };
}

export async function deleteDraftInvoiceDb(invoiceId: string): Promise<void> {
  const { supabase } = await getCurrentContext();
  const { error } = await supabase
    .from("invoices")
    .delete()
    .eq("id", invoiceId)
    .eq("status", "draft");
  if (error) throw new Error(error.message);
}

export async function cancelInvoiceDb(
  invoiceId: string,
  reason: string
): Promise<void> {
  const { supabase } = await getCurrentContext();
  const { error } = await supabase.rpc("cancel_invoice", {
    p_invoice_id: invoiceId,
    p_reason: reason,
  });
  if (error) throw new Error(error.message);
}

export async function duplicateInvoiceDb(
  invoiceId: string,
  asReplacement = false
): Promise<{ id: string }> {
  const { supabase } = await getCurrentContext();
  const { data, error } = await supabase.rpc("duplicate_invoice", {
    p_invoice_id: invoiceId,
    p_as_replacement: asReplacement,
  });
  if (error || !data) {
    throw new Error(error?.message ?? "Duplication impossible.");
  }
  return { id: data };
}

export async function recordPaymentDb(input: {
  invoiceId: string;
  amount: number;
  paidOn: string;
  method: PaymentMethod;
  reference: string;
  note: string;
}): Promise<{ id: string }> {
  const { supabase } = await getCurrentContext();
  const { data, error } = await supabase.rpc("record_payment", {
    p_invoice_id: input.invoiceId,
    p_amount: Math.round(input.amount),
    p_paid_on: input.paidOn,
    p_method: input.method,
    p_reference: input.reference,
    p_note: input.note,
  });
  if (error || !data) {
    throw new Error(error?.message ?? "Enregistrement du paiement impossible.");
  }
  return { id: data };
}

export async function deletePaymentDb(paymentId: string): Promise<void> {
  const { supabase } = await getCurrentContext();
  const { error } = await supabase
    .from("payments")
    .delete()
    .eq("id", paymentId);
  if (error) throw new Error(error.message);
}

export async function changeInvoiceStatusDb(
  invoiceId: string,
  targetStatus: "sent" | "paid"
): Promise<{ id: string; number: string | null; status: string }> {
  const { supabase } = await getCurrentContext();

  if (targetStatus === "paid") {
    const { data, error } = await supabase.rpc("mark_invoice_paid", {
      p_invoice_id: invoiceId,
    });
    if (error || !data || data.length === 0) {
      throw new Error(error?.message ?? "Impossible de marquer comme payée.");
    }
    return {
      id: data[0].id,
      number: data[0].number,
      status: data[0].status,
    };
  }

  // targetStatus === "sent"
  const existing = await getInvoiceById(invoiceId);
  if (!existing) throw new Error("Facture introuvable.");
  if (existing.status === "cancelled") {
    throw new Error("Une facture annulée ne peut plus changer de statut.");
  }

  let number = existing.number;
  if (existing.status === "draft") {
    const issued = await issueInvoiceDb(invoiceId);
    number = issued.number;
  }

  const { error: delErr } = await supabase
    .from("payments")
    .delete()
    .eq("invoice_id", invoiceId);
  if (delErr) throw new Error(delErr.message);

  return { id: invoiceId, number, status: "sent" };
}

export async function setPublicLinkDb(
  invoiceId: string,
  enabled: boolean
): Promise<void> {
  const { supabase } = await getCurrentContext();
  const { error } = await supabase.rpc("set_public_link", {
    p_invoice_id: invoiceId,
    p_enabled: enabled,
  });
  if (error) throw new Error(error.message);
}

export async function rotatePublicTokenDb(invoiceId: string): Promise<string> {
  const { supabase } = await getCurrentContext();
  const { data, error } = await supabase.rpc("rotate_public_token", {
    p_invoice_id: invoiceId,
  });
  if (error || !data) {
    throw new Error(error?.message ?? "Impossible de régénérer le lien.");
  }
  return data;
}

export async function upsertClientDb(
  input: Omit<Client, "id" | "archivedAt" | "createdAt"> & { id?: string }
): Promise<Client> {
  const { supabase, orgId } = await getCurrentContext();
  const payload = {
    name: input.name,
    contact_name: input.contactName,
    email: input.email,
    phone: input.phone,
    address: input.address,
    city: input.city,
    country_code: input.countryCode,
    tax_id: input.taxId,
    notes: input.notes,
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("clients")
      .update(payload)
      .eq("id", input.id)
      .eq("org_id", orgId)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Mise à jour impossible.");
    return mapClient(data);
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({ ...payload, org_id: orgId })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Création impossible.");
  return mapClient(data);
}

export async function archiveClientDb(
  clientId: string
): Promise<{ archived: boolean }> {
  const { supabase, orgId } = await getCurrentContext();
  const { count } = await supabase
    .from("invoices")
    .select("id", { count: "exact", head: true })
    .eq("org_id", orgId)
    .eq("client_id", clientId);

  if ((count ?? 0) > 0) {
    const { error } = await supabase
      .from("clients")
      .update({ archived_at: new Date().toISOString() })
      .eq("id", clientId)
      .eq("org_id", orgId);
    if (error) throw new Error(error.message);
    return { archived: true };
  }

  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", clientId)
    .eq("org_id", orgId);
  if (error) throw new Error(error.message);
  return { archived: false };
}

export async function upsertProductDb(
  input: Omit<Product, "id" | "archivedAt"> & { id?: string }
): Promise<Product> {
  const { supabase, orgId } = await getCurrentContext();
  const payload = {
    name: input.name,
    description: input.description,
    unit: input.unit,
    unit_price: Math.round(input.unitPrice),
    tax_rate: input.taxRate,
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", input.id)
      .eq("org_id", orgId)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Mise à jour impossible.");
    return mapProduct(data);
  }

  const { data, error } = await supabase
    .from("products")
    .insert({ ...payload, org_id: orgId })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Création impossible.");
  return mapProduct(data);
}

export async function archiveProductDb(productId: string): Promise<void> {
  const { supabase, orgId } = await getCurrentContext();
  const { error } = await supabase
    .from("products")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", productId)
    .eq("org_id", orgId);
  if (error) throw new Error(error.message);
}

async function uploadLogoToStorageIfNeeded(
  supabase: Awaited<ReturnType<typeof createClient>>,
  orgId: string,
  logoDataUrl: string | null | undefined
): Promise<string | null | undefined> {
  if (logoDataUrl === undefined) return undefined;
  if (logoDataUrl === null || logoDataUrl === "") return null;
  if (!logoDataUrl.startsWith("data:image/")) {
    return logoDataUrl;
  }

  const match = logoDataUrl.match(/^data:(image\/(png|jpeg|jpg|webp));base64,(.+)$/i);
  if (!match) {
    throw new Error("Format d'image non supporté (PNG, JPEG ou WebP uniquement).");
  }
  const mime = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  const buffer = Buffer.from(match[3], "base64");

  if (buffer.byteLength > 2 * 1024 * 1024) {
    throw new Error("Le logo ne doit pas dépasser 2 Mo.");
  }

  const path = `${orgId}/logo.${ext}`;
  const { error: uploadErr } = await supabase.storage
    .from("org-assets")
    .upload(path, buffer, {
      contentType: mime,
      upsert: true,
    });

  if (uploadErr) {
    throw new Error(`Échec du téléversement du logo : ${uploadErr.message}`);
  }

  const { data: pub } = supabase.storage.from("org-assets").getPublicUrl(path);
  return `${pub.publicUrl}?v=${Date.now()}`;
}

export async function updateOrganizationDb(
  patch: Partial<Organization>
): Promise<void> {
  const { supabase, orgId, organization } = await getCurrentContext();
  const nextCountry = patch.countryCode
    ? COUNTRIES[patch.countryCode]
    : COUNTRIES[organization.countryCode];

  const uploadedLogoUrl = await uploadLogoToStorageIfNeeded(
    supabase,
    orgId,
    patch.logoDataUrl
  );

  const updatePayload: Database["public"]["Tables"]["organizations"]["Update"] = {};

  if (patch.name !== undefined) updatePayload.name = patch.name;
  if (patch.legalName !== undefined) updatePayload.legal_name = patch.legalName;
  if (patch.email !== undefined) updatePayload.email = patch.email;
  if (patch.phone !== undefined) updatePayload.phone = patch.phone;
  if (patch.address !== undefined) updatePayload.address = patch.address;
  if (patch.city !== undefined) updatePayload.city = patch.city;
  if (patch.countryCode !== undefined) {
    updatePayload.country_code = nextCountry.code;
    updatePayload.currency = nextCountry.currency;
    updatePayload.timezone = nextCountry.timezone;
  }
  if (patch.taxId !== undefined) updatePayload.tax_id = patch.taxId;
  if (patch.rccm !== undefined) updatePayload.rccm = patch.rccm;
  if (uploadedLogoUrl !== undefined) updatePayload.logo_url = uploadedLogoUrl;
  if (patch.defaultTaxRate !== undefined) {
    updatePayload.default_tax_rate = patch.defaultTaxRate;
  }
  if (patch.invoicePrefix !== undefined) {
    updatePayload.invoice_prefix = patch.invoicePrefix;
  }
  if (patch.defaultPaymentTermsDays !== undefined) {
    updatePayload.default_payment_terms_days = patch.defaultPaymentTermsDays;
  }
  if (patch.defaultNotes !== undefined) updatePayload.default_notes = patch.defaultNotes;
  if (patch.defaultTerms !== undefined) updatePayload.default_terms = patch.defaultTerms;
  if (patch.paymentDetails !== undefined) {
    updatePayload.payment_details =
      patch.paymentDetails as unknown as NonNullable<Json>;
  }
  if (patch.signatureName !== undefined) {
    updatePayload.signature_name = patch.signatureName;
  }

  const { error } = await supabase
    .from("organizations")
    .update(updatePayload)
    .eq("id", orgId);

  if (error) throw new Error(error.message);
}
