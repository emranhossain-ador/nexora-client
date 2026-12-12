import { z } from "zod"

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(120, "Keep your name under 120 characters"),
})
export type ProfileValues = z.infer<typeof profileSchema>

/** Organization fields from docs: slug is lowercase letters, digits and hyphens (3–48). */
export const organizationSchema = z.object({
  name: z.string().trim().min(1, "Enter a workspace name").max(100, "Keep the name under 100 characters"),
  slug: z.string().trim().regex(/^[a-z0-9-]{3,48}$/, "Use 3–48 lowercase letters, numbers or hyphens"),
  billingEmail: z.string().trim().refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address"),
})
export type OrganizationValues = z.infer<typeof organizationSchema>

export const regionalSchema = z.object({
  timezone: z.string().min(1, "Choose a timezone"),
  defaultCurrency: z.string().regex(/^[A-Z]{3}$/, "Choose a currency"),
})
export type RegionalValues = z.infer<typeof regionalSchema>

export const TIMEZONES = ["UTC", "Europe/London", "Europe/Berlin", "America/New_York", "America/Los_Angeles", "Asia/Dhaka", "Asia/Tokyo", "Australia/Sydney"]
