"use client"

import { FolderKanban, FolderSearch, Plus } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"

import { AvatarGroup } from "@/components/shared/avatar-group"
import { DataTable, type Column, type SortState } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterSelect } from "@/components/shared/filter-select"
import { FilterTabs } from "@/components/shared/filter-tabs"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { ProgressBar } from "@/components/shared/progress-bar"
import { ProjectStatusBadge } from "@/components/shared/status-badges"
import { SearchInput } from "@/components/shared/search-input"
import { ViewToggle, type ViewMode } from "@/components/shared/view-toggle"
import { Button } from "@/components/ui/button"
import { usePaged } from "@/hooks/use-paged"
import { formatDate } from "@/lib/dates"
import { routes } from "@/lib/routes"
import { projectStatusTone } from "@/lib/status"
import { useCreateDialog } from "@/lib/use-create-dialog"
import { cn } from "@/lib/utils"
import { PROJECT_STATUSES, type ProjectStatus } from "@/types/domain"
import type { ClientSummary, ProjectView, UserSummary } from "@/types/views"

import { ProjectCard, progressTone } from "./project-card"
import { ProjectFormDialog } from "./project-form-dialog"

type SortKey = "newest" | "due"

export function ProjectsView({
  initialProjects,
  clients,
  currentUser,
}: {
  initialProjects: ProjectView[]
  clients: ClientSummary[]
  currentUser: UserSummary
}) {
  const [projects, setProjects] = useState(initialProjects)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"all" | ProjectStatus>("all")
  const [clientId, setClientId] = useState("all")
  const [sort, setSort] = useState<SortKey>("newest")
  const [view, setView] = useState<ViewMode>("grid")
  const dialog = useCreateDialog()

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: projects.length }
    for (const s of PROJECT_STATUSES) c[s] = projects.filter((p) => p.status === s).length
    return c
  }, [projects])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects
      .filter((p) => status === "all" || p.status === status)
      .filter((p) => clientId === "all" || (clientId === "none" ? p.clientId === null : p.clientId === clientId))
      .filter((p) => !q || `${p.name} ${p.client?.name ?? ""}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "due"
          ? (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999")
          : b.createdAt.localeCompare(a.createdAt)
      )
  }, [projects, query, status, clientId, sort])

  const paged = usePaged(filtered, view === "grid" ? 9 : 10)
  const hasFilters = query !== "" || status !== "all" || clientId !== "all"

  function clearFilters() {
    setQuery("")
    setStatus("all")
    setClientId("all")
    paged.reset()
  }

  const [tableSort, setTableSort] = useState<SortState>({ id: "created", direction: "desc" })
  const columns: Column<ProjectView>[] = [
    {
      id: "project",
      header: "Project",
      cell: (p) => {
        const body = (
          <>
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: p.color ?? "var(--primary)" }} aria-hidden />
            <span className="min-w-0">
              <span className="block truncate text-label font-medium group-hover:text-primary">{p.name}</span>
              <span className="block truncate text-meta text-muted-foreground">{p.localOnly ? "Demo · not saved" : (p.client?.name ?? "Internal")}</span>
            </span>
          </>
        )
        return p.localOnly ? <div className="flex min-w-0 items-center gap-3">{body}</div> : <Link href={routes.project(p.slug)} className="group flex min-w-0 items-center gap-3">{body}</Link>
      },
    },
    { id: "status", header: "Status", cell: (p) => <ProjectStatusBadge status={p.status} /> },
    {
      id: "progress",
      header: "Progress",
      className: "w-44",
      cell: (p) => (
        <div className="flex items-center gap-2.5">
          <ProgressBar value={p.progress.percent} size="sm" tone={progressTone(p)} label={`${p.name} progress`} className="flex-1" />
          <span className="tabular w-9 text-right text-meta text-muted-foreground">{p.progress.percent}%</span>
        </div>
      ),
    },
    { id: "members", header: "Team", hideBelow: "lg", cell: (p) => <AvatarGroup people={p.members} max={3} /> },
    { id: "start", header: "Start", hideBelow: "xl", cell: (p) => <span className="text-label text-muted-foreground">{formatDate(p.startDate, "short")}</span> },
    {
      id: "due",
      header: "Deadline",
      sortable: true,
      cell: (p) => <span className={cn("text-label", p.isOverdue ? "font-medium text-danger-soft-foreground" : "text-muted-foreground")}>{formatDate(p.dueDate, "short")}</span>,
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Projects"
        description="Plan work, track progress and keep every client engagement on schedule."
        actions={<Button onClick={() => dialog.setOpen(true)}><Plus /> New project</Button>}
      />

      <div className="space-y-4">
        <FilterTabs
          label="Filter projects by status"
          value={status}
          onChange={(v) => { setStatus(v as typeof status); paged.reset() }}
          options={[{ value: "all", label: "All", count: counts.all }, ...PROJECT_STATUSES.map((s) => ({ value: s, label: projectStatusTone[s].label, count: counts[s] }))]}
        />
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput label="Search projects" placeholder="Search projects or clients…" value={query} onChange={(v) => { setQuery(v); paged.reset() }} className="sm:max-w-sm" />
          <div className="grid flex-1 grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap lg:justify-end">
            <FilterSelect
              label="Client"
              value={clientId}
              onValueChange={(v) => { setClientId(v); paged.reset() }}
              options={[{ value: "all", label: "All clients" }, { value: "none", label: "Internal" }, ...clients.map((c) => ({ value: c._id, label: c.name }))]}
            />
            <FilterSelect
              label="Sort"
              value={sort}
              onValueChange={(v) => setSort(v as SortKey)}
              options={[{ value: "newest", label: "Newest" }, { value: "due", label: "Deadline (soonest)" }]}
            />
            <ViewToggle value={view} onChange={(v) => { setView(v); paged.reset() }} className="col-span-2 justify-self-end sm:ml-auto lg:ml-0" />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        projects.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No projects yet" description="Create your first project to start planning tasks and tracking progress." action={<Button onClick={() => dialog.setOpen(true)}><Plus /> New project</Button>} />
        ) : (
          <EmptyState icon={FolderSearch} title="No projects match your filters" description="Try a different search term or clear the filters." action={hasFilters ? <Button variant="outline" onClick={clearFilters}>Clear filters</Button> : undefined} />
        )
      ) : (
        <>
          {view === "grid" ? (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {paged.pageItems.map((p) => (
                <li key={p._id} className="min-w-0"><ProjectCard project={p} /></li>
              ))}
            </ul>
          ) : (
            <DataTable
              caption="Projects"
              columns={columns}
              rows={[...paged.pageItems].sort((a, b) => {
                if (tableSort.id !== "due") return 0
                const r = (a.dueDate ?? "").localeCompare(b.dueDate ?? "")
                return tableSort.direction === "asc" ? r : -r
              })}
              getRowId={(p) => p._id}
              renderCard={(p) => <ProjectCard project={p} />}
              sort={tableSort}
              onSortChange={setTableSort}
            />
          )}
          <Pagination
            rangeStart={paged.rangeStart}
            rangeEnd={paged.rangeEnd}
            hasPrev={paged.hasPrev}
            hasNext={paged.hasNext}
            onPrev={paged.prev}
            onNext={paged.next}
            pageSize={paged.pageSize}
            onPageSizeChange={paged.setPageSize}
            pageSizeOptions={view === "grid" ? [9, 18] : [10, 25]}
          />
        </>
      )}

      <ProjectFormDialog
        open={dialog.open}
        onOpenChange={dialog.setOpen}
        clients={clients}
        currentUser={currentUser}
        existingSlugs={projects.map((p) => p.slug)}
        onCreate={(p) => { setProjects((rows) => [p, ...rows]); setSort("newest"); setStatus("all") }}
      />
    </PageContainer>
  )
}
