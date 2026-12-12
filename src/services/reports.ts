import { daysFromNow } from "@/lib/dates"
import { MONTHS_2026, cumulativeClients, tasksCompletedByMonth } from "./mock/history"
import { getMonthlyRevenue, type MonthlyRevenue } from "./dashboard"
import { getProjects } from "./projects"
import { getActiveOrganization } from "./session"
import { getTasks } from "./tasks"
import { users } from "./mock/fixtures-core"

export type RangeKey = "3m" | "6m" | "12m"
export const RANGE_OPTIONS: { value: RangeKey; label: string; months: number }[] = [
  { value: "3m", label: "Last 3 months", months: 3 },
  { value: "6m", label: "Last 6 months", months: 6 },
  { value: "12m", label: "Last 12 months", months: 12 },
]

export type ScheduleHealth = "on_track" | "at_risk" | "behind"

export type ReportsData = {
  currency: string
  revenue: MonthlyRevenue[]
  taskFlow: { month: string; label: string; completed: number; created: number }[]
  clientGrowth: { month: string; label: string; clients: number }[]
  projectPerformance: {
    slug: string
    name: string
    progress: number
    timeElapsed: number
    health: ScheduleHealth
  }[]
  teamProductivity: { name: string; completed: number; inProgress: number; hours: number }[]
}

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(`${month}-15T12:00:00Z`))

/** All ranges share one dataset; the UI slices it (cheap, and keeps the service stateless). */
export async function getReports(): Promise<ReportsData> {
  const [org, revenue, projects, tasks] = await Promise.all([
    getActiveOrganization(),
    getMonthlyRevenue(),
    getProjects(),
    getTasks(),
  ])

  const projectPerformance = projects
    .filter((p) => p.status === "active" && p.startDate && p.dueDate)
    .map((p) => {
      const total = daysFromNow(p.dueDate!) - daysFromNow(p.startDate!)
      const elapsed = Math.min(100, Math.max(0, Math.round(((0 - daysFromNow(p.startDate!)) / total) * 100)))
      const gap = elapsed - p.progress.percent
      return {
        slug: p.slug,
        name: p.name,
        progress: p.progress.percent,
        timeElapsed: elapsed,
        health: (gap <= 25 ? "on_track" : gap <= 50 ? "at_risk" : "behind") as ScheduleHealth,
      }
    })

  return {
    currency: org.defaultCurrency,
    revenue,
    taskFlow: MONTHS_2026.map((month) => ({ month, label: monthLabel(month), ...tasksCompletedByMonth[month] })),
    clientGrowth: MONTHS_2026.map((month) => ({ month, label: monthLabel(month), clients: cumulativeClients[month] })),
    projectPerformance,
    teamProductivity: users
      .filter((u) => u.status === "active")
      .map((u) => {
        const mine = tasks.filter((t) => t.assigneeIds.includes(u._id))
        return {
          name: u.name.split(" ")[0],
          completed: mine.filter((t) => t.status === "done").length,
          inProgress: mine.filter((t) => t.status === "in_progress" || t.status === "in_review").length,
          hours: Math.round(mine.filter((t) => t.status === "done").reduce((s, t) => s + (t.estimateMinutes ?? 0), 0) / 60),
        }
      })
      .sort((a, b) => b.completed - a.completed),
  }
}
