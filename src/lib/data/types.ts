import type { CountryCode, CurrencyCode } from "@/config/countries";
import type { DiscountType } from "@/lib/invoice/calculations";
import type { InvoiceStoredStatus } from "@/lib/invoice/status";

export type PaymentMethod =
  | "wave"
  | "orange_money"
  | "mtn_momo"
  | "moov_money"
  | "bank_transfer"
  | "cash"
  | "card"
  | "cheque"
  | "other";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  wave: "Wave",
  orange_money: "Orange Money",
  mtn_momo: "MTN MoMo",
  moov_money: "Moov Money",
  bank_transfer: "Virement bancaire",
  cash: "Espèces",
  card: "Carte bancaire",
  cheque: "Chèque",
  other: "Autre",
};

export interface PaymentDetails {
  bankName: string;
  accountNumber: string;
  wavePhone: string;
  orangeMoneyPhone: string;
  mtnMomoPhone: string;
  moovMoneyPhone: string;
}

export interface Organization {
  id: string;
  name: string;
  legalName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  countryCode: CountryCode;
  timezone: string;
  currency: CurrencyCode;
  taxId: string;
  rccm: string;
  logoDataUrl: string | null;
  defaultTaxRate: number;
  invoicePrefix: string;
  defaultPaymentTermsDays: number;
  defaultNotes: string;
  defaultTerms: string;
  paymentDetails: PaymentDetails;
  signatureName: string;
  ownerName: string;
  ownerEmail: string;
  ownerInitials: string;
}

export interface Client {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  countryCode: CountryCode;
  taxId: string;
  notes: string;
  archivedAt: string | null;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  unit: string;
  unitPrice: number;
  taxRate: number;
  archivedAt: string | null;
}

export interface InvoiceItem {
  id: string;
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  lineSubtotal: number;
}

export interface ClientSnapshot {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  taxId: string;
}

export interface OrganizationSnapshot {
  name: string;
  legalName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  countryCode: CountryCode;
  taxId: string;
  rccm: string;
  logoDataUrl: string | null;
  paymentDetails: PaymentDetails;
  signatureName: string;
}

export interface InvoiceEvent {
  id: string;
  type:
    | "created"
    | "draft_updated"
    | "issued"
    | "payment_recorded"
    | "payment_deleted"
    | "status_changed"
    | "cancelled"
    | "replaced"
    | "link_disabled"
    | "link_enabled"
    | "link_rotated";
  label: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  paidOn: string;
  method: PaymentMethod;
  reference: string;
  note: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  number: string | null;
  status: InvoiceStoredStatus;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  clientId: string;
  clientSnapshot: ClientSnapshot;
  orgSnapshot: OrganizationSnapshot;
  items: InvoiceItem[];
  discountType: DiscountType;
  discountValue: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  notes: string;
  terms: string;
  replacesInvoiceId: string | null;
  replacesInvoiceNumber: string | null;
  replacedByInvoiceId: string | null;
  replacedByInvoiceNumber: string | null;
  cancellationReason: string | null;
  publicToken: string | null;
  publicLinkEnabled: boolean;
  issuedAt: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  events: InvoiceEvent[];
  createdAt: string;
}

export type RevenueGranularity = "monthly" | "quarterly" | "yearly";

export interface RevenuePoint {
  label: string;
  fullLabel: string;
  billed: number;
  paid: number;
}
