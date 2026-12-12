import type { AuthId, EntityType, IsoDate, ObjectIdString } from "./common"

/** `activity_log` collection: append-only, rendered from embedded snapshots. */
export type ActivityLog = {
  _id: ObjectIdString
  organizationId: AuthId
  actorId: AuthId | null
  actorName: string | null
  action: string
  entityType: EntityType
  entityId: string
  entityName: string | null
  metadata: Record<string, unknown> | null
  ip: string | null
  createdAt: IsoDate
}
