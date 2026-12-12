import { z } from "zod"

import { parseMajorToMinor } from "@/lib/money"

/**
 * Invoice input. Server-owned fields (number, status, subtotal/tax/total,
 * paid amounts) are intentionally absent (docs S-R6); totals shown in the
 * form are previews only. Limits follow docs/database-design.md.
 */
const lineItemSchema = z.object({
  description: z.string().trim().min(1, "Describe the item").max(500, "Keep it under 500 characters"),
  quantity: z.string().trim(),
  unitAmount: z.string().trim(),
})

export const invoiceFormSchema = z
  .object({
    clientId: z.string().min(1, "Choose a client"),
    projectId: z.string(),
    currency: z.string().regex(/^[A-Z]{3}$/, "Choose a currency"),
    issueDate: z.string().min(1, "Choose an issue date"),
    dueDate: z.string().min(1, "Choose a due date"),
    lineItems: z.array(lineItemSchema).min(1, "Add at least one line item").max(200, "At most 200 line items"),
    discount: z.string().trim(),
    taxRate: z.string().trim(),
    notes: z.string().trim().max(5000, "Keep notes under 5,000 characters"),
  })
  .superRefine((v, ctx) => {
    if (v.issueDate && v.dueDate && v.dueDate < v.issueDate) {
      ctx.addIssue({ code: "custom", path: ["dueDate"], message: "The due date can't be before the issue date" })
    }
    v.lineItems.forEach((item, i) => {
      const qty = Number(item.quantity)
      if (!/^\d+(\.\d{1,3})?$/.test(item.quantity) || !(qty > 0)) {
        ctx.addIssue({ code: "custom", path: ["lineItems", i, "quantity"], message: "Enter a quantity above 0" })
      }
      if (parseMajorToMinor(item.unitAmount, v.currency) === null) {
        ctx.addIssue({ code: "custom", path: ["lineItems", i, "unitAmount"], message: "Enter a valid amount" })
      }
    })
    if (v.discount !== "" && parseMajorToMinor(v.discount, v.currency) === null) {
      ctx.addIssue({ code: "custom", path: ["discount"], message: "Enter a valid amount" })
    }
    if (v.taxRate !== "" && !(/^\d{1,3}(\.\d{1,2})?$/.test(v.taxRate) && Number(v.taxRate) <= 100)) {
      ctx.addIssue({ code: "custom", path: ["taxRate"], message: "Enter a rate from 0 to 100" })
    }
  })

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>

export const paymentFormSchema = z.object({
  amount: z.string().trim().min(1, "Enter the amount received"),
  method: z.enum(["bank_transfer", "card", "cash", "check", "other"]),
  paidAt: z.string().min(1, "Choose the payment date"),
  reference: z.string().trim().max(120, "Keep the reference under 120 characters"),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>
