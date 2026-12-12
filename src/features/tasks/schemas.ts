import { z } from "zod"

import { TASK_PRIORITIES, TASK_STATUSES } from "@/types/domain"

/** Task input. Limits follow docs/database-design.md (assignees ≤ 20, tags ≤ 20 of 1–40 chars). */
export const taskFormSchema = z
  .object({
    title: z.string().trim().min(1, "Give the task a title").max(300, "Keep the title under 300 characters"),
    description: z.string().trim().max(5000, "Keep the description under 5,000 characters"),
    projectId: z.string().min(1, "Choose a project"),
    status: z.enum(TASK_STATUSES),
    priority: z.enum(TASK_PRIORITIES),
    assigneeIds: z.array(z.string()).max(20, "At most 20 assignees"),
    dueDate: z.string(),
    tags: z.string(),
  })
  .superRefine((v, ctx) => {
    const tags = parseTags(v.tags)
    if (tags.length > 20) ctx.addIssue({ code: "custom", path: ["tags"], message: "Use at most 20 tags" })
    else if (tags.some((t) => t.length > 40)) ctx.addIssue({ code: "custom", path: ["tags"], message: "Each tag can be up to 40 characters" })
  })

export type TaskFormValues = z.infer<typeof taskFormSchema>

export function parseTags(input: string): string[] {
  return [...new Set(input.split(",").map((t) => t.trim()).filter(Boolean))]
}
