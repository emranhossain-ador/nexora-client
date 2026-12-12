import type {
  AuthId,
  CurrencyCode,
  IsoDate,
  Minor,
  ObjectIdString,
} from "./common"

export const INVOICE_STATUSES = [
  "draft",
  "sent",
  "viewed",
  "paid",
  "overdue",
  "void",
] as const
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]

export const PAYMENT_METHODS = [
  "bank_transfer",
  "card",
  "cash",
  "check",
  "other",
] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export type InvoiceLineItem = {
  description: string
  quantity: number
  unitAmountMinor: Minor
  amountMinor: Minor
}

export type InvoicePayment = {
  id: ObjectIdString
  amountMinor: Minor
  paidAt: IsoDate
  method: PaymentMethod
  reference?: string
  recordedBy?: AuthId
  createdAt: IsoDate
}

/** `invoice` collection. Never deleted: invoices are voided. Money is integer minor units. */
export type Invoice = {
  _id: ObjectIdString
  organizationId: AuthId
  number: string | null
  clientId: ObjectIdString
  projectId: ObjectIdString | null
  status: InvoiceStatus
  currency: CurrencyCode
  lineItems: InvoiceLineItem[]
  discountMinor: Minor
  taxRateBasisPoints: number
  subtotalMinor: Minor
  taxMinor: Minor
  totalMinor: Minor
  paidAmountMinor: Minor
  payments: InvoicePayment[]
  issueDate: IsoDate | null
  dueDate: IsoDate | null
  sentAt: IsoDate | null
  viewedAt: IsoDate | null
  paidAt: IsoDate | null
  voidedAt: IsoDate | null
  notes: string | null
  terms: string | null
  createdBy: AuthId
  createdAt: IsoDate
  updatedAt: IsoDate
}
