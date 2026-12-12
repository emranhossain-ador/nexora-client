import { z } from "zod"

import { PROJECT_STATUSES } from "@/types/domain"

/**
 * Create/edit project input. Limits follow docs/database-design.md. Server-owned
 * fields (organizationId, slug, createdBy, timestamps) are never accepted (S-R6).
 */
export const projectFormSchema = z
  .object({
    name: z.string().trim().min(1, "Give the project a name").max(200, "Keep the name under 200 characters"),
    clientId: z.string(),
    description: z.string().trim().max(5000, "Keep the description under 5,000 characters"),
    status: z.enum(PROJECT_STATUSES),
    startDate: z.string(),
    dueDate: z.string(),
  })
  .refine((v) => !v.startDate || !v.dueDate || v.dueDate >= v.startDate, {
    path: ["dueDate"],
    message: "The deadline can't be before the start date",
  })

export type ProjectFormValues = z.infer<typeof projectFormSchema>

export const NO_CLIENT = "none"
