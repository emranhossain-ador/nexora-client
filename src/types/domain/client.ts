import type { AuthId, CurrencyCode, IsoDate, ObjectIdString } from "./common"

export const CLIENT_STATUSES = ["active", "archived"] as const
export type ClientStatus = (typeof CLIENT_STATUSES)[number]

export type ClientAddress = {
  line1: string
  line2: string
  city: string
  region: string
  postalCode: string
  country: string
}

/** `client` collection (soft delete via `deletedAt`). */
export type Client = {
  _id: ObjectIdString
  organizationId: AuthId
  name: string
  companyName: string | null
  email: string | null
  phone: string | null
  address: ClientAddress | null
  taxId: string | null
  currency: CurrencyCode | null
  status: ClientStatus
  notes: string | null
  deletedAt: IsoDate | null
  createdBy: AuthId
  createdAt: IsoDate
  updatedAt: IsoDate
}
