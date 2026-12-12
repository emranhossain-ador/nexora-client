import type { AuthId, ObjectIdString } from "@/types/domain"

/**
 * Deterministic 24-hex ids for fixtures (docs N1/N2: both id families
 * serialize to 24-hex strings). kind: 0 user, 1 org, 2 member, 3 invitation,
 * 4 client, 5 project, 6 task, 7 invoice, 8 notification, 9 activity, a payment.
 */
const PREFIX = "65f1d0e4a1b2c3d4e5f6"

function hexId(kind: number, n: number): string {
  return PREFIX + kind.toString(16) + n.toString(16).padStart(3, "0")
}

export const userId = (n: number): AuthId => hexId(0, n)
export const orgId = (n: number): AuthId => hexId(1, n)
export const memberId = (n: number): AuthId => hexId(2, n)
export const invitationId = (n: number): AuthId => hexId(3, n)
export const clientId = (n: number): ObjectIdString => hexId(4, n)
export const projectId = (n: number): ObjectIdString => hexId(5, n)
export const taskId = (n: number): ObjectIdString => hexId(6, n)
export const invoiceId = (n: number): ObjectIdString => hexId(7, n)
export const notificationId = (n: number): ObjectIdString => hexId(8, n)
export const activityId = (n: number): ObjectIdString => hexId(9, n)
export const paymentId = (n: number): ObjectIdString => hexId(10, n)
