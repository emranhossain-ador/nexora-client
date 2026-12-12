import type { AuthId, EntityType, IsoDate, ObjectIdString } from "./common"

export const NOTIFICATION_TYPES = [
  "task_assigned",
  "task_due_soon",
  "comment_added",
  "mention",
  "invoice_sent",
  "invoice_paid",
  "invoice_overdue",
  "member_joined",
  "invitation_created",
  "project_due_soon",
] as const
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

/** `notification` collection. `readAt: null` means unread. Content is immutable. */
export type Notification = {
  _id: ObjectIdString
  organizationId: AuthId
  userId: AuthId
  type: NotificationType
  title: string
  body: string | null
  entityType: EntityType | null
  entityId: string | null
  link: string | null
  readAt: IsoDate | null
  expireAt: IsoDate | null
  createdAt: IsoDate
}
