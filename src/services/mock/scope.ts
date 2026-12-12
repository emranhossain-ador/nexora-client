import { MOCK_ACTIVE_ORG_ID } from "@/config/mock"

/**
 * Tenant scoping and soft-delete filtering live here, never in callers.
 * Real data access takes the organization from the session (docs S-R1/S-R2),
 * so no service accepts an organizationId argument.
 */
export function scoped<T extends { organizationId: string }>(rows: T[]): T[] {
  return rows.filter((row) => row.organizationId === MOCK_ACTIVE_ORG_ID)
}

export function alive<T extends { deletedAt: string | null }>(rows: T[]): T[] {
  return rows.filter((row) => row.deletedAt === null)
}

export { progressOf } from "@/lib/progress"
