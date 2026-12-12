import type { AuthId, IsoDate, ObjectIdString } from "./common"

export const PROJECT_STATUSES = [
  "planning",
  "active",
  "on_hold",
  "completed",
  "cancelled",
] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

/** `project` collection (soft delete). No stored task counts or progress. */
export type Project = {
  _id: ObjectIdString
  organizationId: AuthId
  name: string
  slug: string
  description: string | null
  status: ProjectStatus
  clientId: ObjectIdString | null
  memberIds: AuthId[]
  startDate: IsoDate | null
  dueDate: IsoDate | null
  color: string | null
  deletedAt: IsoDate | null
  createdBy: AuthId
  createdAt: IsoDate
  updatedAt: IsoDate
}
