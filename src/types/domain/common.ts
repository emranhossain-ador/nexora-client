/**
 * Shared primitives for frontend domain types.
 *
 * These mirror docs/database-design.md exactly (field names, enums, `_id`).
 * Over the wire both Better Auth string ids and application ObjectIds
 * serialize to 24-hex strings, and BSON dates serialize to UTC ISO strings.
 */

/** 24-hex id of a Better Auth-owned document (user, organization, member, invitation). */
export type AuthId = string
/** 24-hex id of an application-owned document (client, project, task, invoice, ...). */
export type ObjectIdString = string
/** UTC ISO-8601 timestamp. */
export type IsoDate = string
/** ISO 4217 alpha-3 currency code, e.g. "USD". */
export type CurrencyCode = string
/** Integer minor units (cents). Never a float. */
export type Minor = number

export const ENTITY_TYPES = [
  "project",
  "task",
  "invoice",
  "client",
  "member",
  "organization",
  "invitation",
] as const
export type EntityType = (typeof ENTITY_TYPES)[number]
