import { computeInvoiceTotals, lineAmountMinor, parseMajorToMinor } from "@/lib/money"
import type { InvoiceLineItem } from "@/types/domain"

import type { InvoiceFormValues } from "./schemas"

/** Turns raw form strings into integer minor units. Invalid input counts as zero. */
export function invoiceFromForm(values: Pick<InvoiceFormValues, "lineItems" | "discount" | "taxRate" | "currency">) {
  const lineItems: InvoiceLineItem[] = values.lineItems.map((item) => {
    const quantity = Number(item.quantity)
    const unitAmountMinor = parseMajorToMinor(item.unitAmount, values.currency) ?? 0
    const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0
    return { description: item.description, quantity: safeQty, unitAmountMinor, amountMinor: lineAmountMinor(safeQty, unitAmountMinor) }
  })
  const discountMinor = values.discount === "" ? 0 : (parseMajorToMinor(values.discount, values.currency) ?? 0)
  const taxRateBasisPoints = values.taxRate === "" ? 0 : Math.round(Number(values.taxRate) * 100) || 0
  return { lineItems, discountMinor, taxRateBasisPoints, ...computeInvoiceTotals(lineItems, discountMinor, taxRateBasisPoints) }
}

/** Demo-only: the real number is assigned by the server's atomic counter (docs S-R9). */
export function nextInvoiceNumber(existing: (string | null)[]): string {
  const max = existing.reduce((m, n) => {
    const match = n?.match(/-(\d{5})$/)
    return match ? Math.max(m, Number(match[1])) : m
  }, 0)
  return `INV-northstar-2026-${String(max + 1).padStart(5, "0")}`
}
