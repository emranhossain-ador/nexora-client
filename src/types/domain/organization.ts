import type { AuthId, CurrencyCode, IsoDate } from "./common"

export const ORGANIZATION_STATUSES = ["active", "suspended", "deleted"] as const
export type OrganizationStatus = (typeof ORGANIZATION_STATUSES)[number]

export const PLANS = ["free", "pro", "enterprise"] as const
export type Plan = (typeof PLANS)[number]

/** `organization` collection (Better Auth organization plugin). */
export type Organization = {
  _id: AuthId
  name: string
  slug: string
  logo: string | null
  metadata: string | null
  status: OrganizationStatus
  billingEmail: string | null
  defaultCurrency: CurrencyCode
  timezone: string
  plan: Plan
  createdAt: IsoDate
  updatedAt: IsoDate
}
