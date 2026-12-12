import type { AuthId, IsoDate, ObjectIdString } from "./common"

export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "in_review",
  "blocked",
  "done",
  "cancelled",
] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export type ChecklistItem = { text: string; done: boolean }

/** `task` collection (soft delete). `position` orders cards inside a Kanban column. */
export type Task = {
  _id: ObjectIdString
  organizationId: AuthId
  projectId: ObjectIdString
  parentId: ObjectIdString | null
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  assigneeIds: AuthId[]
  position: number
  startDate: IsoDate | null
  dueDate: IsoDate | null
  estimateMinutes: number | null
  tags: string[]
  checklist: ChecklistItem[]
  completedAt: IsoDate | null
  deletedAt: IsoDate | null
  createdBy: AuthId
  updatedBy: AuthId | null
  createdAt: IsoDate
  updatedAt: IsoDate
}
