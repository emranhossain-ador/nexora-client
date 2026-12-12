import type { AuthId, IsoDate } from "./common"

export const USER_STATUSES = ["active", "suspended", "deleted"] as const
export type UserStatus = (typeof USER_STATUSES)[number]

export const PLATFORM_ROLES = ["none", "super_admin"] as const
export type PlatformRole = (typeof PLATFORM_ROLES)[number]

/** `user` collection (Better Auth core). */
export type User = {
  _id: AuthId
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  platformRole: PlatformRole
  status: UserStatus
  createdAt: IsoDate
  updatedAt: IsoDate
}
