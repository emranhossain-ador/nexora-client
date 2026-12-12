import { z } from "zod"

/**
 * UI-level validation only. Real credential rules belong to the auth provider;
 * the 8-character minimum here is a placeholder until they are decided.
 */
const email = z.string().trim().min(1, "Enter your email address").max(320).pipe(z.email("Enter a valid email address"))
const password = z.string().min(8, "Use at least 8 characters").max(128, "Use 128 characters or fewer")

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password"), remember: z.boolean() })
export type LoginValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name").max(120, "Keep your name under 120 characters"),
    email,
    password,
    terms: z.boolean().refine((v) => v, "Accept the terms to continue"),
  })
export type RegisterValues = z.infer<typeof registerSchema>

export const forgotSchema = z.object({ email })
export type ForgotValues = z.infer<typeof forgotSchema>

export const resetSchema = z
  .object({ password, confirm: z.string().min(1, "Confirm your new password") })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords don't match" })
export type ResetValues = z.infer<typeof resetSchema>

export function passwordScore(value: string): number {
  let score = 0
  if (value.length >= 8) score++
  if (value.length >= 12) score++
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++
  return score
}
