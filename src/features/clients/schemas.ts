import { z } from "zod"

const optionalEmail = z
  .string()
  .trim()
  .max(320, "That email is too long")
  .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address")

/** Client input. Limits follow docs/database-design.md (name ≤ 200, phone ≤ 40, currency ISO 4217). */
export const clientFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the client's name").max(200, "Keep the name under 200 characters"),
  companyName: z.string().trim().max(200, "Keep the company name under 200 characters"),
  email: optionalEmail,
  phone: z.string().trim().max(40, "Keep the phone number under 40 characters"),
  city: z.string().trim().max(120),
  country: z.string().trim().max(120),
  currency: z.string().regex(/^[A-Z]{3}$/, "Choose a currency"),
  notes: z.string().trim().max(5000, "Keep notes under 5,000 characters"),
})

export type ClientFormValues = z.infer<typeof clientFormSchema>

export const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY"] as const
