import { MOCK_NOW } from "@/config/mock"
import { daysFromNow } from "@/lib/dates"
import type { ActivityLog, ProjectStatus, TaskStatus } from "@/types/domain"
import type { ProjectView, TaskView, UserSummary } from "@/types/views"

import { baseCollectedMajor, baseInvoicedMajor, MONTHS_2026 } from "./mock/history"
import { clients, users } from "./mock/fixtures-core"
import { invoices } from "./mock/fixtures-work"
import { alive, scoped } from "./mock/scope"
import { getRecentActivity } from "./activity"
import { getProjects } from "./projects"
import { getActiveOrganization } from "./session"
import { getTasks } from "./tasks"

const DAY = 86_400_000
const monthKey = (iso: string) => iso.slice(0, 7)

export type MonthlyRevenue = { month: string; label: string; collectedMinor: number; invoicedMinor: number }

/** Mock history plus fixture invoices, in the organization's default currency only. */
export async function getMonthlyRevenue(): Promise<MonthlyRevenue[]> {
  const org = await getActiveOrganization()
  const rows = scoped(invoices).filter((i) => i.currency === org.defaultCurrency)
  return MONTHS_2026.map((month) => {
    const collected = rows.flatMap((i) => i.payments).filter((p) => monthKey(p.paidAt) === month)
    const issued = rows.filter((i) => i.status !== "draft" && i.status !== "void" && i.issueDate && monthKey(i.issueDate) === month)
    const label = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(`${month}-15T12:00:00Z`))
    return {
      month,
      label,
      collectedMinor: (baseCollectedMajor[month] ?? 0) * 100 + collected.reduce((s, p) => s + p.amountMinor, 0),
      invoicedMinor: (baseInvoicedMajor[month] ?? 0) * 100 + issued.reduce((s, i) => s + i.totalMinor, 0),
    }
  })
}

export type DeadlineItem = {
  id: string
  type: "task" | "project"
  title: string
  context: string
  dueDate: string
  daysLeft: number
  priority: TaskView["priority"] | null
  href: string
}

export type OverviewData = {
  currency: string
  stats: {
    totalProjects: number
    activeProjects: number
    completedTasks: number
    totalClients: number
    newProjects30d: number
    completedTasks30d: number
    newClients30d: number
    activeClients: number
  }
  finance: { collectedThisMonthMinor: number; outstandingMinor: number; overdueMinor: number; overdueCount: number }
  revenue: MonthlyRevenue[]
  projectsByStatus: { status: ProjectStatus; count: number }[]
  progressProjects: ProjectView[]
  recentProjects: ProjectView[]
  deadlines: DeadlineItem[]
  teamPerformance: { user: UserSummary; completed: number; inProgress: number; overdue: number }[]
  taskSummary: { status: TaskStatus; count: number }[]
  taskTotals: { open: number; overdue: number; dueThisWeek: number }
  activity: ActivityLog[]
}

export async function getOverview(): Promise<OverviewData> {
  const [org, projects, tasks, revenue, activity] = await Promise.all([
    getActiveOrganization(),
    getProjects(),
    getTasks(),
    getMonthlyRevenue(),
    getRecentActivity(8),
  ])
  const now = MOCK_NOW.getTime()
  const within30 = (iso: string | null) => iso !== null && now - new Date(iso).getTime() <= 30 * DAY && new Date(iso).getTime() <= now
  const orgClients = alive(scoped(clients))
  const orgInvoices = scoped(invoices).filter((i) => i.currency === org.defaultCurrency)
  const live = orgInvoices.filter((i) => i.status !== "draft" && i.status !== "void")
  const thisMonth = revenue[revenue.length - 1]

  const openTasks = tasks.filter((t) => t.status !== "done" && t.status !== "cancelled")
  const deadlines: DeadlineItem[] = [
    ...openTasks
      .filter((t) => t.dueDate && daysFromNow(t.dueDate) <= 14)
      .map<DeadlineItem>((t) => ({
        id: t._id, type: "task", title: t.title, context: t.project.name,
        dueDate: t.dueDate!, daysLeft: daysFromNow(t.dueDate!), priority: t.priority, href: "/dashboard/tasks",
      })),
    ...projects
      .filter((p) => (p.status === "active" || p.status === "planning") && p.dueDate && daysFromNow(p.dueDate) >= 0 && daysFromNow(p.dueDate) <= 30)
      .map<DeadlineItem>((p) => ({
        id: p._id, type: "project", title: p.name, context: p.client?.name ?? "Internal",
        dueDate: p.dueDate!, daysLeft: daysFromNow(p.dueDate!), priority: null, href: `/dashboard/projects/${p.slug}`,
      })),
  ]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 7)

  const statuses: ProjectStatus[] = ["active", "planning", "on_hold", "completed", "cancelled"]
  const taskStatuses: TaskStatus[] = ["todo", "in_progress", "in_review", "blocked", "done"]

  return {
    currency: org.defaultCurrency,
    stats: {
      totalProjects: projects.length,
      activeProjects: projects.filter((p) => p.status === "active").length,
      completedTasks: tasks.filter((t) => t.status === "done").length,
      totalClients: orgClients.length,
      newProjects30d: projects.filter((p) => within30(p.createdAt)).length,
      completedTasks30d: tasks.filter((t) => within30(t.completedAt)).length,
      newClients30d: orgClients.filter((c) => within30(c.createdAt)).length,
      activeClients: orgClients.filter((c) => c.status === "active").length,
    },
    finance: {
      collectedThisMonthMinor: thisMonth.collectedMinor,
      outstandingMinor: live.reduce((s, i) => s + (i.totalMinor - i.paidAmountMinor), 0),
      overdueMinor: live.filter((i) => i.status === "overdue").reduce((s, i) => s + (i.totalMinor - i.paidAmountMinor), 0),
      overdueCount: live.filter((i) => i.status === "overdue").length,
    },
    revenue: revenue.slice(-6),
    projectsByStatus: statuses.map((status) => ({ status, count: projects.filter((p) => p.status === status).length })),
    progressProjects: projects.filter((p) => p.status === "active").sort((a, b) => b.progress.percent - a.progress.percent).slice(0, 6),
    recentProjects: [...projects].filter((p) => p.status !== "cancelled").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5),
    deadlines,
    teamPerformance: users
      .filter((u) => u.status === "active")
      .map((user) => {
        const mine = tasks.filter((t) => t.assigneeIds.includes(user._id))
        return {
          user: { _id: user._id, name: user.name, email: user.email, image: user.image },
          completed: mine.filter((t) => t.status === "done").length,
          inProgress: mine.filter((t) => t.status === "in_progress" || t.status === "in_review").length,
          overdue: mine.filter((t) => t.status !== "done" && t.status !== "cancelled" && t.dueDate && daysFromNow(t.dueDate) < 0).length,
        }
      })
      .sort((a, b) => b.completed - a.completed)
      .slice(0, 5),
    taskSummary: taskStatuses.map((status) => ({ status, count: tasks.filter((t) => t.status === status).length })),
    taskTotals: {
      open: openTasks.length,
      overdue: openTasks.filter((t) => t.dueDate && daysFromNow(t.dueDate) < 0).length,
      dueThisWeek: openTasks.filter((t) => t.dueDate && daysFromNow(t.dueDate) >= 0 && daysFromNow(t.dueDate) <= 7).length,
    },
    activity,
  }
}
