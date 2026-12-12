"use client"

import { CircleDollarSign, FileText, Hourglass, Plus, Receipt, SearchX, TriangleAlert } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"

import { DataTable, type Column, type SortState } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterSelect } from "@/components/shared/filter-select"
import { FilterTabs } from "@/components/shared/filter-tabs"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { SearchInput } from "@/components/shared/search-input"
import { StatCard } from "@/components/shared/stat-card"
import { InvoiceStatusBadge } from "@/components/shared/status-badges"
import { CompanyAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { usePaged } from "@/hooks/use-paged"
import { formatDate } from "@/lib/dates"
import { formatMinor } from "@/lib/money"
import { routes } from "@/lib/routes"
import { useCreateDialog } from "@/lib/use-create-dialog"
import { cn } from "@/lib/utils"
import type { InvoiceFormOptions } from "@/services/invoices"
import type { InvoiceView } from "@/types/views"

import { InvoiceFormDialog } from "./invoice-form-dialog"

const isPending = (i: InvoiceView) => i.status === "sent" || i.status === "viewed"

export function InvoicesView({ initialInvoices, options }: { initialInvoices: InvoiceView[]; options: InvoiceFormOptions }) {
  const [invoices, setInvoices] = useState(initialInvoices)
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState("all")
  const [clientId, setClientId] = useState("all")
  const [sort, setSort] = useState<SortState>({ id: "issued", direction: "desc" })
  const dialog = useCreateDialog()
  const currency = options.defaultCurrency

  const summary = useMemo(() => {
    const own = invoices.filter((i) => i.currency === currency)
    const sum = (rows: InvoiceView[], pick: (i: InvoiceView) => number) => rows.reduce((s, i) => s + pick(i), 0)
    const paid = own.filter((i) => i.status === "paid")
    const pending = own.filter(isPending)
    const overdue = own.filter((i) => i.status === "overdue")
    return {
      paid: { n: paid.length, amount: sum(own, (i) => i.paidAmountMinor) },
      pending: { n: pending.length, amount: sum(pending, (i) => i.balanceMinor) },
      overdue: { n: overdue.length, amount: sum(overdue, (i) => i.balanceMinor) },
      foreign: invoices.some((i) => i.currency !== currency),
    }
  }, [invoices, currency])

  const counts = useMemo(
    () => ({
      all: invoices.length,
      draft: invoices.filter((i) => i.status === "draft").length,
      pending: invoices.filter(isPending).length,
      paid: invoices.filter((i) => i.status === "paid").length,
      overdue: invoices.filter((i) => i.status === "overdue").length,
      void: invoices.filter((i) => i.status === "void").length,
    }),
    [invoices]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = invoices
      .filter((i) => tab === "all" || (tab === "pending" ? isPending(i) : i.status === tab))
      .filter((i) => clientId === "all" || i.clientId === clientId)
      .filter((i) => !q || `${i.number ?? "draft"} ${i.client.name}`.toLowerCase().includes(q))
    const key = (i: InvoiceView) => (sort.id === "due" ? (i.dueDate ?? "") : (i.issueDate ?? i.createdAt))
    rows.sort((a, b) => key(a).localeCompare(key(b)))
    return sort.direction === "desc" ? rows.reverse() : rows
  }, [invoices, tab, clientId, query, sort])

  const paged = usePaged(filtered, 10)
  const clientLookup = useMemo(() => Object.fromEntries(invoices.map((i) => [i.clientId, i.client])), [invoices])
  const lookupAll = { ...clientLookup, ...Object.fromEntries(options.clients.map((c) => [c._id, { _id: c._id, name: c.name, companyName: null, status: "active" as const, currency: c.currency }])) }

  const columns: Column<InvoiceView>[] = [
    {
      id: "number",
      header: "Invoice",
      cell: (i) => {
        const body = (
          <>
            <span className={cn("block truncate text-label font-medium group-hover:text-primary", !i.number && "text-muted-foreground")}>{i.number ?? "Draft"}</span>
            {i.localOnly ? <span className="block truncate text-meta text-muted-foreground">Demo · not saved</span> : i.project ? <span className="block truncate text-meta text-muted-foreground">{i.project.name}</span> : null}
          </>
        )
        return i.localOnly ? <div className="block min-w-0">{body}</div> : <Link href={routes.invoice(i._id)} className="group block min-w-0">{body}</Link>
      },
    },
    { id: "client", header: "Client", cell: (i) => <span className="flex min-w-0 items-center gap-2.5"><CompanyAvatar name={i.client.name} size="sm" /><span className="truncate text-label">{i.client.name}</span></span> },
    { id: "amount", header: "Amount", align: "right", cell: (i) => <span className="tabular text-label font-medium">{formatMinor(i.totalMinor, i.currency)}</span> },
    { id: "issued", header: "Issued", sortable: true, hideBelow: "lg", cell: (i) => <span className="text-label text-muted-foreground">{formatDate(i.issueDate, "short")}</span> },
    { id: "due", header: "Due", sortable: true, cell: (i) => <span className={cn("text-label", i.status === "overdue" ? "font-medium text-danger-soft-foreground" : "text-muted-foreground")}>{formatDate(i.dueDate, "short")}</span> },
    { id: "status", header: "Status", cell: (i) => <InvoiceStatusBadge status={i.status} partial={i.isPartiallyPaid} /> },
  ]

  return (
    <PageContainer>
      <PageHeader title="Invoices" description="Create, send and track payments for every client engagement." actions={<Button onClick={() => dialog.setOpen(true)}><Plus /> Create invoice</Button>} />

      <section aria-label="Invoice summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total invoices" value={invoices.length} icon={Receipt} hint={`${counts.draft} drafts`} />
        <StatCard label="Paid" value={formatMinor(summary.paid.amount, currency, { compact: true })} icon={CircleDollarSign} tone="success" hint={`${summary.paid.n} paid in full`} />
        <StatCard label="Pending" value={formatMinor(summary.pending.amount, currency, { compact: true })} icon={Hourglass} tone="primary" hint={`${summary.pending.n} awaiting payment`} />
        <StatCard label="Overdue" value={formatMinor(summary.overdue.amount, currency, { compact: true })} icon={TriangleAlert} tone="danger" hint={`${summary.overdue.n} past due`} />
      </section>
      {summary.foreign ? <p className="-mt-3 text-meta text-muted-foreground">Summary cards count {currency} invoices only. Invoices in other currencies are listed below in their own currency.</p> : null}

      <div className="space-y-4">
        <FilterTabs label="Filter invoices by status" value={tab} onChange={(v) => { setTab(v); paged.reset() }} options={[{ value: "all", label: "All", count: counts.all }, { value: "draft", label: "Draft", count: counts.draft }, { value: "pending", label: "Pending", count: counts.pending }, { value: "paid", label: "Paid", count: counts.paid }, { value: "overdue", label: "Overdue", count: counts.overdue }, { value: "void", label: "Void", count: counts.void }]} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput label="Search invoices" placeholder="Search by number or client…" value={query} onChange={(v) => { setQuery(v); paged.reset() }} />
          <FilterSelect label="Client" value={clientId} onValueChange={(v) => { setClientId(v); paged.reset() }} options={[{ value: "all", label: "All clients" }, ...options.clients.map((c) => ({ value: c._id, label: c.name }))]} className="sm:ml-auto" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={invoices.length === 0 ? FileText : SearchX} title={invoices.length === 0 ? "No invoices yet" : "No invoices match your filters"} description={invoices.length === 0 ? "Create your first invoice to start getting paid." : "Try another status, client or search term."} action={invoices.length === 0 ? <Button onClick={() => dialog.setOpen(true)}><Plus /> Create invoice</Button> : <Button variant="outline" onClick={() => { setQuery(""); setTab("all"); setClientId("all") }}>Clear filters</Button>} />
      ) : (
        <>
          <DataTable
            caption="Invoices"
            columns={columns}
            rows={paged.pageItems}
            getRowId={(i) => i._id}
            sort={sort}
            onSortChange={setSort}
            renderCard={(i) => (
              <Card className="gap-3 py-4">
                {(() => {
                  const inner = (
                    <>
                      <span className="min-w-0"><span className="block truncate text-label font-medium">{i.number ?? "Draft"}</span><span className="block truncate text-meta text-muted-foreground">{i.localOnly ? "Demo · not saved" : i.client.name}</span></span>
                      <span className="tabular text-label font-semibold">{formatMinor(i.totalMinor, i.currency)}</span>
                    </>
                  )
                  return i.localOnly ? <div className="flex items-start justify-between gap-3 px-4">{inner}</div> : <Link href={routes.invoice(i._id)} className="flex items-start justify-between gap-3 px-4">{inner}</Link>
                })()}
                <div className="flex items-center justify-between gap-2 border-t px-4 pt-3">
                  <InvoiceStatusBadge status={i.status} partial={i.isPartiallyPaid} />
                  <span className="text-meta text-muted-foreground">{i.dueDate ? `Due ${formatDate(i.dueDate, "short")}` : "Not issued"}</span>
                </div>
              </Card>
            )}
          />
          <Pagination rangeStart={paged.rangeStart} rangeEnd={paged.rangeEnd} hasPrev={paged.hasPrev} hasNext={paged.hasNext} onPrev={paged.prev} onNext={paged.next} pageSize={paged.pageSize} onPageSizeChange={paged.setPageSize} />
        </>
      )}

      <InvoiceFormDialog open={dialog.open} onOpenChange={dialog.setOpen} options={options} existingNumbers={invoices.map((i) => i.number)} clientLookup={lookupAll} onCreate={(inv) => { setInvoices((rows) => [inv, ...rows]); setTab("all"); setSort({ id: "issued", direction: "desc" }) }} />
    </PageContainer>
  )
}
