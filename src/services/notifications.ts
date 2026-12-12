import { MOCK_ACTIVE_ORG_ID, MOCK_CURRENT_USER_ID } from "@/config/mock"
import type { Notification } from "@/types/domain"

import { notifications } from "./mock/fixtures-work"

/** Notifications are user-scoped within the tenant (docs §4.13). */
export async function getNotifications(): Promise<Notification[]> {
  return notifications
    .filter((n) => n.organizationId === MOCK_ACTIVE_ORG_ID && n.userId === MOCK_CURRENT_USER_ID)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
