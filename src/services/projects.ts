import { MOCK_NOW } from "@/config/mock"
import type { ActivityLog } from "@/types/domain"
import type { InvoiceView, ProjectView, TaskView, UserSummary } from "@/types/views"

import { clients, projects, users } from "./mock/fixtures-core"
import { activityLogs, tasks as taskRows } from "./mock/fixtures-work"
import { alive, progressOf, scoped } from "./mock/scope"
import { getInvoices } from "./invoices"
import { getTasks } from "./tasks"

function toSummary(id: string): UserSummary | null {
  const u = users.find((x) => x._id === id)
  return u ? { _id: u._id, name: u.name, email: u.email, image: u.image } : null
}

export async function getProjects(): Promise<ProjectView[]> {
  const projectTasks = alive(scoped(taskRows))
  return alive(scoped(projects)).map((project) => {
    const client = project.clientId ? clients.find((c) => c._id === project.clientId) : undefined
    const dueMs = project.dueDate ? new Date(project.dueDate).getTime() : null
    const open = project.status === "active" || project.status === "planning" || project.status === "on_hold"
    return {
      ...project,
      client: client
        ? { _id: client._id, name: client.name, companyName: client.companyName, status: client.status, currency: client.currency }
        : null,
      members: project.memberIds.map(toSummary).filter((m): m is UserSummary => m !== null),
      createdByUser: toSummary(project.createdBy),
      progress: progressOf(projectTasks.filter((t) => t.projectId === project._id)),
      isOverdue: dueMs !== null && dueMs < MOCK_NOW.getTime() && open,
    }
  })
}

export type ProjectDetail = {
  project: ProjectView
  tasks: TaskView[]
  invoices: InvoiceView[]
  activity: ActivityLog[]
}

export async function getProjectDetail(slug: string): Promise<ProjectDetail | null> {
  const project = (await getProjects()).find((p) => p.slug === slug)
  if (!project) return null
  const [tasks, invoices] = await Promise.all([getTasks(), getInvoices()])
  const projectTasks = tasks.filter((t) => t.projectId === project._id)
  const relatedIds = new Set([project._id, ...projectTasks.map((t) => t._id)])
  return {
    project,
    tasks: projectTasks,
    invoices: invoices.filter((i) => i.projectId === project._id),
    activity: scoped(activityLogs)
      .filter((a) => relatedIds.has(a.entityId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }
}

export async function getProjectSlugs(): Promise<string[]> {
  return alive(scoped(projects)).map((p) => p.slug)
}
