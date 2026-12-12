import type { CurrencyCode, Minor } from "@/types/domain"

/**
 * Money helpers. Stored amounts are always integer minor units (docs N3).
 * Dividing by the exponent happens only for display.
 */

const exponentCache = new Map<string, number>()

/** Minor-unit exponent for an ISO 4217 code (USD 2, JPY 0, KWD 3). */
export function currencyExponent(currency: CurrencyCode): number {
  const cached = exponentCache.get(currency)
  if (cached !== undefined) return cached
  let exponent = 2
  try {
    exponent = new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions()
      .maximumFractionDigits ?? 2
  } catch {
    exponent = 2
  }
  exponentCache.set(currency, exponent)
  return exponent
}

export function formatMinor(
  amountMinor: Minor,
  currency: CurrencyCode,
  options?: { compact?: boolean }
): string {
  const exponent = currencyExponent(currency)
  const value = amountMinor / 10 ** exponent
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: options?.compact ? "compact" : "standard",
    minimumFractionDigits: options?.compact ? 0 : exponent,
    maximumFractionDigits: options?.compact ? 1 : exponent,
  }).format(value)
}

/**
 * Parses what a person typed ("1,250.50") into integer minor units using
 * string arithmetic only, so no float rounding can leak into stored values.
 * Returns null for anything that is not a plain non-negative amount.
 */
export function parseMajorToMinor(input: string, currency: CurrencyCode): Minor | null {
  const cleaned = input.trim().replace(/,/g, "")
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null
  const exponent = currencyExponent(currency)
  const [whole, fraction = ""] = cleaned.split(".")
  if (fraction.length > exponent && /[1-9]/.test(fraction.slice(exponent))) return null
  const padded = (fraction + "0".repeat(exponent)).slice(0, exponent)
  const minor = Number(whole + padded)
  return Number.isSafeInteger(minor) ? minor : null
}

/** Minor units to an editable major-unit string ("125000" -> "1250.00"). */
export function minorToMajorString(amountMinor: Minor, currency: CurrencyCode): string {
  const exponent = currencyExponent(currency)
  const digits = String(amountMinor).padStart(exponent + 1, "0")
  const whole = digits.slice(0, digits.length - exponent)
  const fraction = digits.slice(digits.length - exponent)
  return exponent === 0 ? whole : `${whole}.${fraction}`
}

export function lineAmountMinor(quantity: number, unitAmountMinor: Minor): Minor {
  return Math.round(quantity * unitAmountMinor)
}

export function basisPointsToPercent(basisPoints: number): string {
  return `${(basisPoints / 100).toFixed(basisPoints % 100 === 0 ? 0 : 2)}%`
}

/**
 * Preview-only totals (the server owns the authoritative values, S-R6).
 * Discount applies before tax, matching the approved sample documents.
 */
export function computeInvoiceTotals(
  lines: { amountMinor: Minor }[],
  discountMinor: Minor,
  taxRateBasisPoints: number
) {
  const gross = lines.reduce((sum, line) => sum + line.amountMinor, 0)
  const subtotalMinor = Math.max(0, gross - discountMinor)
  const taxMinor = Math.round((subtotalMinor * taxRateBasisPoints) / 10000)
  return { grossMinor: gross, subtotalMinor, taxMinor, totalMinor: subtotalMinor + taxMinor }
}
