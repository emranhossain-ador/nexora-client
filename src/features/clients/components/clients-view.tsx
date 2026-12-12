"use client"

import { Mail, Phone, Plus, SearchX, Users } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"

import { DataTable, type Column } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterSelect } from "@/components/shared/filter-select"
import { FilterTabs } from "@/components/shared/filter-tabs"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { SearchInput } from "@/components/shared/search-input"
import { StatCard } from "@/components/shared/stat-card"
import { ClientStatusBadge } from "@/components/shared/status-badges"
import { CompanyAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { usePaged } from "@/hooks/use-paged"
import { formatDate } from "@/lib/dates"
import { formatMinor } from "@/lib/money"
import { routes } from "@/lib/routes"
import { useCreateDialog } from "@/lib/use-create-dialog"
import { pluralize } from "@/lib/format"
import type { ClientView } from "@/types/views"

import { ClientFormDialog } from "./client-form-dialog"

function ClientIdentity({ client }: { client: ClientView }) {
  const body = (
    <>
      <CompanyAvatar name={client.name} />
      <span className="min-w-0">
        <span className="block truncate text-label font-medium group-hover:text-primary">{client.name}</span>
        <span className="block truncate text-meta text-muted-foreground">{client.localOnly ? "Demo · not saved" : (client.companyName ?? "—")}</span>
      </span>
    </>
  )
  return client.localOnly ? <div className="flex min-w-0 items-center gap-3">{body}</div> : <Link href={routes.client(client._id)} className="group flex min-w-0 items-center gap-3">{body}</Link>
}

export function ClientsView({ initialClients, defaultCurrency, currentUserId }: { initialClients: ClientView[]; defaultCurrency: string; currentUserId: string }) {
  const [clients, setClients] = useState(initialClients)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const [sort, setSort] = useState("newest")
  const dialog = useCreateDialog()

  const stats = useMemo(() => {
    const own = clients.filter((c) => c.currency === defaultCurrency)
    return {
      active: clients.filter((c) => c.status === "active").length,
      archived: clients.filter((c) => c.status === "archived").length,
      withProjects: clients.filter((c) => c.activeProjectCount > 0).length,
      outstanding: own.reduce((s, c) => s + c.outstandingMinor, 0),
    }
  }, [clients, defaultCurrency])

  const filtered = useMemo(() => {
    // The approved index supports anchored-prefix search on the name only.
    const q = query.trim().toLowerCase()
    return clients
      .filter((c) => status === "all" || c.status === status)
      .filter((c) => !q || c.name.toLowerCase().startsWith(q))
      .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)))
  }, [clients, query, status, sort])

  const paged = usePaged(filtered, 10)

  const columns: Column<ClientView>[] = [
    { id: "client", header: "Client", cell: (c) => <ClientIdentity client={c} /> },
    {
      id: "contact",
      header: "Contact",
      hideBelow: "lg",
      cell: (c) => (
        <div className="min-w-0 space-y-0.5 text-label">
          <span className="block truncate">{c.email ?? "—"}</span>
          <span className="block truncate text-meta text-muted-foreground">{c.phone ?? ""}</span>
        </div>
      ),
    },
    { id: "projects", header: "Projects", cell: (c) => <span className="text-label"><span className="tabular font-medium">{c.projectCount}</span> <span className="text-muted-foreground">{c.activeProjectCount > 0 ? `· ${c.activeProjectCount} active` : ""}</span></span> },
    { id: "outstanding", header: "Outstanding", align: "right", hideBelow: "xl", cell: (c) => <span className="tabular text-label">{c.outstandingMinor > 0 ? formatMinor(c.outstandingMinor, c.currency ?? defaultCurrency) : <span className="text-muted-foreground">—</span>}</span> },
    { id: "status", header: "Status", cell: (c) => <ClientStatusBadge status={c.status} /> },
    { id: "added", header: "Added", sortable: false, hideBelow: "xl", cell: (c) => <span className="text-label text-muted-foreground">{formatDate(c.createdAt, "short")}</span> },
    { id: "view", header: <span className="sr-only">Actions</span>, align: "right", cell: (c) => c.localOnly ? null : <Button asChild variant="ghost" size="sm"><Link href={routes.client(c._id)}>View<span className="sr-only"> {c.name}</span></Link></Button> },
  ]

  return (
    <PageContainer>
      <PageHeader title="Clients" description="Everyone you do business with, their projects and what they owe." actions={<Button onClick={() => dialog.setOpen(true)}><Plus /> Add client</Button>} />

      <section aria-label="Client statistics" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total clients" value={clients.length} icon={Users} hint={`${stats.archived} archived`} />
        <StatCard label="Active clients" value={stats.active} tone="success" hint="Currently engaged" />
        <StatCard label="With active projects" value={stats.withProjects} tone="warning" hint="Work in progress" />
        <StatCard label={`Outstanding (${defaultCurrency})`} value={formatMinor(stats.outstanding, defaultCurrency, { compact: true })} tone="danger" hint="Unpaid balances" />
      </section>

      <div className="space-y-4">
        <FilterTabs label="Filter clients by status" value={status} onChange={(v) => { setStatus(v); paged.reset() }} options={[{ value: "all", label: "All", count: clients.length }, { value: "active", label: "Active", count: stats.active }, { value: "archived", label: "Archived", count: stats.archived }]} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput label="Search clients by name" placeholder="Search by name…" value={query} onChange={(v) => { setQuery(v); paged.reset() }} />
          <FilterSelect label="Sort" value={sort} onValueChange={setSort} options={[{ value: "newest", label: "Newest" }, { value: "name", label: "Name (A–Z)" }]} className="sm:ml-auto" />
        </div>
        {query ? <p className="text-meta text-muted-foreground">Search matches the start of a client’s name.</p> : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={clients.length === 0 ? Users : SearchX} title={clients.length === 0 ? "No clients yet" : "No clients match your search"} description={clients.length === 0 ? "Add your first client to start tracking projects and invoices." : "Names are matched from the start. Try fewer letters or clear the filters."} action={clients.length === 0 ? <Button onClick={() => dialog.setOpen(true)}><Plus /> Add client</Button> : <Button variant="outline" onClick={() => { setQuery(""); setStatus("all") }}>Clear filters</Button>} />
      ) : (
        <>
          <DataTable
            caption="Clients"
            columns={columns}
            rows={paged.pageItems}
            getRowId={(c) => c._id}
            renderCard={(c) => (
              <Card className="gap-3 py-4">
                <div className="flex items-start justify-between gap-3 px-4">
                  <ClientIdentity client={c} />
                  <ClientStatusBadge status={c.status} />
                </div>
                <div className="grid gap-1.5 px-4 text-meta text-muted-foreground">
                  {c.email ? <span className="flex items-center gap-2 truncate"><Mail className="size-3.5 shrink-0" aria-hidden />{c.email}</span> : null}
                  {c.phone ? <span className="flex items-center gap-2"><Phone className="size-3.5 shrink-0" aria-hidden />{c.phone}</span> : null}
                </div>
                <div className="flex items-center justify-between border-t px-4 pt-3 text-meta">
                  <span className="text-muted-foreground">{pluralize(c.projectCount, "project")}</span>
                  <span className="tabular font-medium">{c.outstandingMinor > 0 ? `${formatMinor(c.outstandingMinor, c.currency ?? defaultCurrency)} due` : "Nothing due"}</span>
                </div>
              </Card>
            )}
          />
          <Pagination rangeStart={paged.rangeStart} rangeEnd={paged.rangeEnd} hasPrev={paged.hasPrev} hasNext={paged.hasNext} onPrev={paged.prev} onNext={paged.next} pageSize={paged.pageSize} onPageSizeChange={paged.setPageSize} />
        </>
      )}

      <ClientFormDialog open={dialog.open} onOpenChange={dialog.setOpen} defaultCurrency={defaultCurrency} createdBy={currentUserId} onCreate={(c) => { setClients((rows) => [c, ...rows]); setSort("newest"); setStatus("all") }} />
    </PageContainer>
  )
}
