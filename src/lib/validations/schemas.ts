import { z } from "zod";

export const invoiceLineSchema = z.object({
  productId: z.string().nullable().optional(),
  description: z
    .string()
    .trim()
    .min(1, "La désignation est requise.")
    .max(300, "300 caractères maximum."),
  quantity: z.coerce
    .number()
    .positive("La quantité doit être supérieure à 0.")
    .max(999_999.99, "Quantité maximale dépassée."),
  unitPrice: z.coerce
    .number()
    .int("Le prix unitaire doit être un entier en FCFA.")
    .min(0, "Le prix unitaire ne peut pas être négatif.")
    .max(999_999_999, "Prix unitaire trop élevé."),
  taxRate: z.coerce
    .number()
    .min(0, "La TVA ne peut pas être négative.")
    .max(100, "La TVA ne peut pas dépasser 100 %."),
});

export const invoiceFormSchema = z
  .object({
    invoiceId: z.string().optional(),
    replacesInvoiceId: z.string().nullable().optional(),
    clientId: z.string().min(1, "Veuillez sélectionner un client."),
    issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
    discountType: z.enum(["none", "percent", "fixed"]).default("none"),
    discountValue: z.coerce.number().min(0).default(0),
    notes: z.string().max(1500).default(""),
    terms: z.string().max(1500).default(""),
    items: z
      .array(invoiceLineSchema)
      .min(1, "Ajoutez au moins une ligne à la facture.")
      .max(100, "100 lignes maximum."),
  })
  .refine((data) => data.dueDate >= data.issueDate, {
    message: "L'échéance doit être postérieure ou égale à la date d'émission.",
    path: ["dueDate"],
  })
  .refine(
    (data) => data.discountType !== "percent" || data.discountValue <= 100,
    {
      message: "La remise en pourcentage ne peut pas dépasser 100 %.",
      path: ["discountValue"],
    }
  );

export const clientFormSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .trim()
    .min(2, "Le nom du client doit contenir au moins 2 caractères.")
    .max(150),
  contactName: z.string().trim().max(120).default(""),
  email: z
    .string()
    .trim()
    .email("Adresse e-mail invalide.")
    .or(z.literal(""))
    .default(""),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(250).default(""),
  city: z.string().trim().max(100).default(""),
  countryCode: z.enum([
    "BJ",
    "SN",
    "CI",
    "TG",
    "BF",
    "ML",
    "NE",
    "CM",
    "GA",
    "CG",
  ]),
  taxId: z.string().trim().max(60).default(""),
  notes: z.string().trim().max(1000).default(""),
});

export const productFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Nom requis.").max(150),
  description: z.string().trim().max(400).default(""),
  unit: z.string().trim().min(1, "Unité requise.").max(30).default("Prestation"),
  unitPrice: z.coerce
    .number()
    .int("Le prix doit être un entier en FCFA.")
    .min(0, "Prix positif requis."),
  taxRate: z.coerce.number().min(0).max(100).default(18),
});

export const paymentFormSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.coerce
    .number()
    .int("Le montant doit être un entier en FCFA.")
    .positive("Le montant doit être supérieur à 0."),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
  method: z.enum([
    "wave",
    "orange_money",
    "mtn_momo",
    "moov_money",
    "bank_transfer",
    "cash",
    "card",
    "cheque",
    "other",
  ]),
  reference: z.string().trim().max(120).default(""),
  note: z.string().trim().max(500).default(""),
});

export const organizationSettingsSchema = z.object({
  name: z.string().trim().min(2, "Nom de l'entreprise requis.").max(150),
  legalName: z.string().trim().max(180).default(""),
  email: z.string().trim().email("Adresse e-mail invalide."),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(250).default(""),
  city: z.string().trim().max(100).default(""),
  countryCode: z.enum([
    "BJ",
    "SN",
    "CI",
    "TG",
    "BF",
    "ML",
    "NE",
    "CM",
    "GA",
    "CG",
  ]),
  taxId: z.string().trim().max(60).default(""),
  rccm: z.string().trim().max(80).default(""),
  logoDataUrl: z.string().nullable().optional(),
});

export const billingSettingsSchema = z.object({
  invoicePrefix: z
    .string()
    .trim()
    .min(2, "Préfixe de 2 à 8 caractères.")
    .max(8)
    .regex(/^[A-Z0-9-]+$/, "Majuscules, chiffres et tirets uniquement."),
  defaultTaxRate: z.coerce.number().min(0).max(100),
  defaultPaymentTermsDays: z.coerce.number().int().min(0).max(365),
  defaultNotes: z.string().max(1500).default(""),
  defaultTerms: z.string().max(1500).default(""),
  signatureName: z.string().trim().max(120).default(""),
  bankName: z.string().trim().max(120).default(""),
  accountNumber: z.string().trim().max(120).default(""),
  wavePhone: z.string().trim().max(40).default(""),
  orangeMoneyPhone: z.string().trim().max(40).default(""),
  mtnMomoPhone: z.string().trim().max(40).default(""),
  moovMoneyPhone: z.string().trim().max(40).default(""),
});
