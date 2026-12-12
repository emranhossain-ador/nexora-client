import type { ActivityLog } from "@/types/domain"

import { activityLogs } from "./mock/fixtures-work"
import { scoped } from "./mock/scope"

export async function getRecentActivity(limit = 10): Promise<ActivityLog[]> {
  return scoped(activityLogs)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
}
