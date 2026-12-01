export type DiscountType = "none" | "percent" | "fixed";

export interface InvoiceLineInput {
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

export interface InvoiceCalculationInput {
  items: InvoiceLineInput[];
  discountType?: DiscountType;
  discountValue?: number;
  amountPaid?: number;
}

export interface InvoiceLineCalculated extends InvoiceLineInput {
  lineSubtotal: number;
}

export interface InvoiceTaxBreakdown {
  rate: number;
  taxableBase: number;
  taxAmount: number;
}

export interface InvoiceCalculationResult {
  lines: InvoiceLineCalculated[];
  subtotal: number;
  discountAmount: number;
  taxBreakdown: InvoiceTaxBreakdown[];
  taxAmount: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
}

export function calculateInvoiceTotals(
  input: InvoiceCalculationInput
): InvoiceCalculationResult {
  const discountType = input.discountType ?? "none";
  const discountValue = Math.max(0, input.discountValue ?? 0);
  const amountPaid = Math.max(0, Math.round(input.amountPaid ?? 0));

  const lines: InvoiceLineCalculated[] = input.items.map((item) => {
    const lineSubtotal = Math.round(item.quantity * item.unitPrice);
    return {
      ...item,
      lineSubtotal,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineSubtotal, 0);

  let discountAmount = 0;
  if (subtotal > 0 && discountType !== "none") {
    if (discountType === "percent") {
      const boundedPercent = Math.min(100, discountValue);
      discountAmount = Math.round((subtotal * boundedPercent) / 100);
    } else if (discountType === "fixed") {
      discountAmount = Math.min(Math.round(discountValue), subtotal);
    }
  }

  const baseByRate = new Map<number, number>();
  for (const line of lines) {
    const current = baseByRate.get(line.taxRate) ?? 0;
    baseByRate.set(line.taxRate, current + line.lineSubtotal);
  }

  const taxBreakdown: InvoiceTaxBreakdown[] = [];
  let taxAmount = 0;

  if (subtotal > 0) {
    const discountRatio = 1 - discountAmount / subtotal;
    for (const [rate, base] of Array.from(baseByRate.entries()).sort(
      (a, b) => a[0] - b[0]
    )) {
      const taxableBase = Math.round(base * discountRatio);
      const rateTax =
        rate === 0 ? 0 : Math.round(base * discountRatio * (rate / 100));
      taxBreakdown.push({
        rate,
        taxableBase,
        taxAmount: rateTax,
      });
      taxAmount += rateTax;
    }
  }

  const total = subtotal - discountAmount + taxAmount;
  const balanceDue = Math.max(0, total - amountPaid);

  return {
    lines,
    subtotal,
    discountAmount,
    taxBreakdown,
    taxAmount,
    total,
    amountPaid,
    balanceDue,
  };
}
