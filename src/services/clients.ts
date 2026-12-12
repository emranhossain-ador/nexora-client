import type { ActivityLog } from "@/types/domain"
import type { ClientView, InvoiceView, ProjectView } from "@/types/views"

import { clients } from "./mock/fixtures-core"
import { activityLogs } from "./mock/fixtures-work"
import { alive, scoped } from "./mock/scope"
import { getInvoices } from "./invoices"
import { getProjects } from "./projects"

export async function getClients(): Promise<ClientView[]> {
  const [projects, invoices] = await Promise.all([getProjects(), getInvoices()])
  return alive(scoped(clients)).map((client) => {
    const clientProjects = projects.filter((p) => p.clientId === client._id)
    const clientInvoices = invoices.filter(
      (i) => i.clientId === client._id && i.status !== "void" && i.status !== "draft"
    )
    return {
      ...client,
      projectCount: clientProjects.length,
      activeProjectCount: clientProjects.filter((p) => p.status === "active").length,
      invoiceCount: invoices.filter((i) => i.clientId === client._id).length,
      billedMinor: clientInvoices.reduce((sum, i) => sum + i.totalMinor, 0),
      outstandingMinor: clientInvoices.reduce((sum, i) => sum + i.balanceMinor, 0),
    }
  })
}

export type ClientDetail = {
  client: ClientView
  projects: ProjectView[]
  invoices: InvoiceView[]
  activity: ActivityLog[]
}

export async function getClientDetail(id: string): Promise<ClientDetail | null> {
  const client = (await getClients()).find((c) => c._id === id)
  if (!client) return null
  const [projects, invoices] = await Promise.all([getProjects(), getInvoices()])
  const clientProjects = projects.filter((p) => p.clientId === id)
  const clientInvoices = invoices.filter((i) => i.clientId === id)
  const related = new Set([id, ...clientProjects.map((p) => p._id), ...clientInvoices.map((i) => i._id)])
  return {
    client,
    projects: clientProjects,
    invoices: clientInvoices,
    activity: scoped(activityLogs)
      .filter((a) => related.has(a.entityId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }
}

export async function getClientIds(): Promise<string[]> {
  return alive(scoped(clients)).map((c) => c._id)
}
