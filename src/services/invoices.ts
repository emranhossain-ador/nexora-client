import type { Client, Organization } from "@/types/domain"
import type { InvoiceView } from "@/types/views"

import { clients, projects } from "./mock/fixtures-core"
import { invoices } from "./mock/fixtures-work"
import { scoped } from "./mock/scope"
import { getActiveOrganization } from "./session"

export async function getInvoices(): Promise<InvoiceView[]> {
  return scoped(invoices)
    .map((invoice) => {
      const client = clients.find((c) => c._id === invoice.clientId)!
      const project = invoice.projectId ? projects.find((p) => p._id === invoice.projectId) : undefined
      const balanceMinor =
        invoice.status === "void" || invoice.status === "draft" ? 0 : invoice.totalMinor - invoice.paidAmountMinor
      return {
        ...invoice,
        client: { _id: client._id, name: client.name, companyName: client.companyName, status: client.status, currency: client.currency },
        project: project ? { _id: project._id, name: project.name, slug: project.slug } : null,
        balanceMinor,
        isPartiallyPaid:
          invoice.status !== "paid" && invoice.status !== "void" && invoice.paidAmountMinor > 0,
      }
    })
    .sort((a, b) => (b.issueDate ?? b.createdAt).localeCompare(a.issueDate ?? a.createdAt))
}

export type InvoiceDetail = {
  invoice: InvoiceView
  client: Client
  organization: Organization
}

export async function getInvoiceDetail(id: string): Promise<InvoiceDetail | null> {
  const invoice = (await getInvoices()).find((i) => i._id === id)
  if (!invoice) return null
  return {
    invoice,
    client: clients.find((c) => c._id === invoice.clientId)!,
    organization: await getActiveOrganization(),
  }
}

export async function getInvoiceIds(): Promise<string[]> {
  return scoped(invoices).map((i) => i._id)
}

export type InvoiceFormOptions = {
  clients: { _id: string; name: string; currency: string | null }[]
  projects: { _id: string; name: string; slug: string; clientId: string | null }[]
  defaultCurrency: string
}

export async function getInvoiceFormOptions(): Promise<InvoiceFormOptions> {
  const org = await getActiveOrganization()
  return {
    clients: scoped(clients)
      .filter((c) => c.status === "active")
      .map((c) => ({ _id: c._id, name: c.name, currency: c.currency })),
    projects: scoped(projects)
      .filter((p) => p.status !== "cancelled")
      .map((p) => ({ _id: p._id, name: p.name, slug: p.slug, clientId: p.clientId })),
    defaultCurrency: org.defaultCurrency,
  }
}
