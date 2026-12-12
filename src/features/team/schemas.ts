import { z } from "zod"

/** Invite input. `owner` can't be granted by invitation; role is validated server-side too (S-R6). */
export const inviteFormSchema = z.object({
  email: z.string().trim().min(1, "Enter an email address").max(320).pipe(z.email("Enter a valid email address")),
  role: z.enum(["admin", "manager", "employee"]),
  note: z.string().trim().max(500, "Keep the note under 500 characters"),
})

export type InviteFormValues = z.infer<typeof inviteFormSchema>
