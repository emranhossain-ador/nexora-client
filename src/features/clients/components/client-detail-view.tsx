"use client"

import { Archive, ArchiveRestore, ArrowLeft, Globe, Mail, MapPin, MoreHorizontal, Phone, Plus, StickyNote, Trash2 } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"

import { ActivityFeed } from "@/components/shared/activity-feed"
import { EmptyState } from "@/components/shared/empty-state"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { ProgressBar } from "@/components/shared/progress-bar"
import { StatCard } from "@/components/shared/stat-card"
import { ClientStatusBadge, InvoiceStatusBadge, ProjectStatusBadge } from "@/components/shared/status-badges"
import { CompanyAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { formatDate } from "@/lib/dates"
import { formatMinor } from "@/lib/money"
import { routes } from "@/lib/routes"
import type { ClientStatus } from "@/types/domain"
import type { ClientDetail } from "@/services/clients"

export function ClientDetailView({ detail }: { detail: ClientDetail }) {
  const { client, projects, invoices, activity } = detail
  const [status, setStatus] = useState<ClientStatus>(client.status)
  const currency = client.currency ?? "USD"
  const address = client.address ? [client.address.line1, client.address.city, client.address.region, client.address.postalCode, client.address.country].filter(Boolean).join(", ") : null
  const liveInvoices = invoices.filter((i) => i.status !== "void" && i.status !== "draft")

  function toggleArchive() {
    const next: ClientStatus = status === "active" ? "archived" : "active"
    setStatus(next)
    toast.success(next === "archived" ? "Client archived" : "Client restored")
  }

  function tryDelete() {
    // Docs: a client with non-void invoices can't be deleted; archive it instead.
    if (invoices.some((i) => i.status !== "void")) {
      toast.error("This client can't be deleted", { description: "It still has invoices. Archive the client instead." })
      return
    }
    toast.success("Client deleted", { description: "Demo data: nothing was changed on a server." })
  }

  return (
    <PageContainer>
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground"><Link href={routes.clients}><ArrowLeft /> All clients</Link></Button>
      </div>
      <PageHeader
        eyebrow={<ClientStatusBadge status={status} />}
        title={
          <span className="flex items-center gap-3">
            <CompanyAvatar name={client.name} size="lg" />
            <span className="min-w-0">
              <span className="block truncate">{client.name}</span>
              <span className="block truncate text-label font-normal tracking-normal text-muted-foreground">{client.companyName}</span>
            </span>
          </span>
        }
        actions={
          <>
            <Button asChild><Link href={`${routes.invoices}?new=1`}><Plus /> Create invoice</Link></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" size="icon" aria-label="Client actions"><MoreHorizontal /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onSelect={toggleArchive}>{status === "active" ? <><Archive /> Archive client</> : <><ArchiveRestore /> Restore client</>}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={tryDelete}><Trash2 /> Delete client</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <section aria-label="Client summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Projects" value={client.projectCount} hint={`${client.activeProjectCount} active`} />
        <StatCard label="Total billed" value={formatMinor(client.billedMinor, currency, { compact: true })} tone="success" hint={`${liveInvoices.length} invoices issued`} />
        <StatCard label="Outstanding" value={formatMinor(client.outstandingMinor, currency)} tone={client.outstandingMinor > 0 ? "danger" : "neutral"} hint="Unpaid balance" />
        <StatCard label="Client since" value={formatDate(client.createdAt, "short")} tone="neutral" hint={formatDate(client.createdAt, "medium")} />
      </section>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-3">
        <div className="grid min-w-0 content-start gap-4 lg:gap-6 xl:col-span-2">
          <Card>
            <CardHeader><CardTitle>Projects</CardTitle><CardDescription>Work done and in progress for this client</CardDescription></CardHeader>
            <CardContent>
              {projects.length === 0 ? <EmptyState icon={Plus} title="No projects yet" description="Projects linked to this client appear here." action={<Button asChild variant="outline"><Link href={`${routes.projects}?new=1`}>New project</Link></Button>} className="py-8" /> : (
                <ul className="-mx-2 divide-y">
                  {projects.map((p) => (
                    <li key={p._id}>
                      <Link href={routes.project(p.slug)} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg px-2 py-3 transition-colors hover:bg-accent">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ background: p.color ?? "var(--primary)" }} aria-hidden />
                        <span className="min-w-0 flex-1 basis-40">
                          <span className="block truncate text-label font-medium">{p.name}</span>
                          <span className="block text-meta text-muted-foreground">Due {formatDate(p.dueDate, "medium")}</span>
                        </span>
                        <span className="flex w-28 items-center gap-2"><ProgressBar value={p.progress.percent} size="sm" label={`${p.name} progress`} /><span className="tabular text-meta text-muted-foreground">{p.progress.percent}%</span></span>
                        <ProjectStatusBadge status={p.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Invoices</CardTitle><CardDescription>{invoices.length} on record</CardDescription></CardHeader>
            <CardContent>
              {invoices.length === 0 ? <p className="py-6 text-center text-label text-muted-foreground">No invoices for this client yet.</p> : (
                <ul className="-mx-2 divide-y">
                  {invoices.map((inv) => (
                    <li key={inv._id}>
                      <Link href={routes.invoice(inv._id)} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg px-2 py-3 transition-colors hover:bg-accent">
                        <span className="min-w-0 flex-1 basis-44">
                          <span className="block truncate text-label font-medium">{inv.number ?? "Draft invoice"}</span>
                          <span className="block text-meta text-muted-foreground">{inv.dueDate ? `Due ${formatDate(inv.dueDate, "medium")}` : "Not issued"}</span>
                        </span>
                        <span className="tabular text-label font-medium">{formatMinor(inv.totalMinor, inv.currency)}</span>
                        <InvoiceStatusBadge status={inv.status} partial={inv.isPartiallyPaid} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid min-w-0 content-start gap-4 lg:gap-6">
          <Card>
            <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid gap-4 text-label">
                <div className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div className="min-w-0"><dt className="sr-only">Email</dt><dd className="break-words">{client.email ? <a href={`mailto:${client.email}`} className="hover:text-primary hover:underline">{client.email}</a> : "—"}</dd></div></div>
                <div className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Phone</dt><dd>{client.phone ? <a href={`tel:${client.phone.replace(/\s/g, "")}`} className="hover:text-primary hover:underline">{client.phone}</a> : "—"}</dd></div></div>
                <div className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Address</dt><dd>{address ?? "—"}</dd></div></div>
                <div className="flex gap-3"><Globe className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Billing currency</dt><dd>Bills in {currency}</dd></div></div>
                {client.notes ? <div className="flex gap-3 border-t pt-4"><StickyNote className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Notes</dt><dd className="text-muted-foreground">{client.notes}</dd></div></div> : null}
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Activity history</CardTitle></CardHeader>
            <CardContent>
              {activity.length === 0 ? <p className="py-4 text-center text-label text-muted-foreground">No activity yet.</p> : <ActivityFeed items={activity.slice(0, 8)} hrefFor={(l) => (l.entityType === "project" ? undefined : undefined)} />}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  )
}
