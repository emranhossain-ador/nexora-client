import type { AuthId, IsoDate } from "./common"

/** Per-organization roles (decision S1). */
export const MEMBER_ROLES = ["owner", "admin", "manager", "employee"] as const
export type MemberRole = (typeof MEMBER_ROLES)[number]

/** `member` collection (Better Auth organization plugin). */
export type Member = {
  _id: AuthId
  organizationId: AuthId
  userId: AuthId
  role: MemberRole
  createdAt: IsoDate
  updatedAt: IsoDate
}

export const INVITATION_STATUSES = ["pending", "accepted", "rejected", "canceled"] as const
export type InvitationStatus = (typeof INVITATION_STATUSES)[number]

/** `invitation` collection (Better Auth organization plugin). */
export type Invitation = {
  _id: AuthId
  organizationId: AuthId
  email: string
  role: MemberRole
  status: InvitationStatus
  expiresAt: IsoDate
  inviterId: AuthId
  createdAt: IsoDate
  updatedAt: IsoDate
}
