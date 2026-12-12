import { dashboardNav } from "@/config/navigation"
import { routes } from "@/lib/routes"
import type { SearchItem } from "@/types/views"

import { getClients } from "./clients"
import { getInvoices } from "./invoices"
import { getProjects } from "./projects"
import { getTasks } from "./tasks"

/** Index for the topbar search. Real search would be a server query. */
export async function getSearchIndex(): Promise<SearchItem[]> {
  const [projects, clients, invoices, tasks] = await Promise.all([getProjects(), getClients(), getInvoices(), getTasks()])
  return [
    ...dashboardNav.flatMap((g) => g.items).map<SearchItem>((i) => ({ id: i.href, type: "page", title: i.title, subtitle: i.description, href: i.href })),
    ...projects.map<SearchItem>((p) => ({ id: p._id, type: "project", title: p.name, subtitle: p.client?.name ?? "Internal project", href: routes.project(p.slug) })),
    ...clients.map<SearchItem>((c) => ({ id: c._id, type: "client", title: c.name, subtitle: c.companyName ?? "Client", href: routes.client(c._id) })),
    ...invoices.filter((i) => i.number).map<SearchItem>((i) => ({ id: i._id, type: "invoice", title: i.number!, subtitle: i.client.name, href: routes.invoice(i._id) })),
    ...tasks.map<SearchItem>((t) => ({ id: t._id, type: "task", title: t.title, subtitle: t.project.name, href: routes.tasks })),
  ]
}
