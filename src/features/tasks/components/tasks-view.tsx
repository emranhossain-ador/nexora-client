"use client"

import { ListTodo, OctagonAlert, Plus, SearchX } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { AvatarGroup } from "@/components/shared/avatar-group"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DataTable, type Column, type SortState } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterSelect } from "@/components/shared/filter-select"
import { FilterTabs } from "@/components/shared/filter-tabs"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { PriorityBadge } from "@/components/shared/status-badges"
import { SearchInput } from "@/components/shared/search-input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { usePaged } from "@/hooks/use-paged"
import { formatDate } from "@/lib/dates"
import { priorityTone, taskStatusTone } from "@/lib/status"
import { useCreateDialog } from "@/lib/use-create-dialog"
import { cn } from "@/lib/utils"
import { TASK_PRIORITIES, TASK_STATUSES, type TaskStatus } from "@/types/domain"
import type { TaskFormOptions } from "@/services/tasks"
import type { TaskView, UserSummary } from "@/types/views"

import { KanbanBoard } from "./kanban-board"
import { TaskCardBody, dueTone } from "./task-card"
import { TaskFormDialog } from "./task-form-dialog"

type Mode = "board" | "list"

export function TasksView({ initialTasks, options, currentUser }: { initialTasks: TaskView[]; options: TaskFormOptions; currentUser: UserSummary }) {
  const [tasks, setTasks] = useState(initialTasks)
  const [mode, setMode] = useState<Mode>("board")
  const [query, setQuery] = useState("")
  const [projectId, setProjectId] = useState("all")
  const [assigneeId, setAssigneeId] = useState("all")
  const [priority, setPriority] = useState("all")
  const [showCancelled, setShowCancelled] = useState(false)
  const [editing, setEditing] = useState<TaskView | null>(null)
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("todo")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const [sort, setSort] = useState<SortState>({ id: "due", direction: "asc" })
  const createFromQuery = useCreateDialog()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tasks.filter(
      (t) =>
        (showCancelled || t.status !== "cancelled") &&
        (projectId === "all" || t.projectId === projectId) &&
        (assigneeId === "all" || (assigneeId === "none" ? t.assigneeIds.length === 0 : t.assigneeIds.includes(assigneeId))) &&
        (priority === "all" || t.priority === priority) &&
        (!q || `${t.title} ${t.project.name} ${t.tags.join(" ")}`.toLowerCase().includes(q))
    )
  }, [tasks, query, projectId, assigneeId, priority, showCancelled])

  const visibleIds = useMemo(() => new Set(filtered.map((t) => t._id)), [filtered])
  const blocked = filtered.filter((t) => t.status === "blocked")
  const cancelled = filtered.filter((t) => t.status === "cancelled")
  const hasFilters = query !== "" || projectId !== "all" || assigneeId !== "all" || priority !== "all"

  const listRows = useMemo(() => {
    const rows = [...filtered]
    if (sort.id === "due") rows.sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))
    return sort.direction === "desc" ? rows.reverse() : rows
  }, [filtered, sort])
  const paged = usePaged(listRows, 10)

  function openCreate(status: TaskStatus = "todo") {
    setEditing(null)
    setDefaultStatus(status)
    setDialogOpen(true)
  }
  function openEdit(task: TaskView) {
    setEditing(task)
    setDialogOpen(true)
  }
  function save(task: TaskView) {
    setTasks((rows) => (rows.some((t) => t._id === task._id) ? rows.map((t) => (t._id === task._id ? task : t)) : [...rows, task]))
  }
  function setStatus(id: string, status: TaskStatus) {
    setTasks((rows) => rows.map((t) => (t._id === id ? { ...t, status } : t)))
    toast.success(`Moved to ${taskStatusTone[status].label}`)
  }
  function clearFilters() {
    setQuery(""); setProjectId("all"); setAssigneeId("all"); setPriority("all"); paged.reset()
  }

  const columns: Column<TaskView>[] = [
    {
      id: "title",
      header: "Task",
      cell: (t) => (
        <button type="button" onClick={() => openEdit(t)} className="group flex min-w-0 flex-col text-left">
          <span className={cn("truncate text-label font-medium group-hover:text-primary", t.status === "done" && "text-muted-foreground line-through")}>{t.title}</span>
          <span className="truncate text-meta text-muted-foreground">{t.project.name}</span>
        </button>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (t) => (
        <Select value={t.status} onValueChange={(v) => setStatus(t._id, v as TaskStatus)}>
          <SelectTrigger size="sm" aria-label={`Status for ${t.title}`} className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>{TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{taskStatusTone[s].label}</SelectItem>)}</SelectContent>
        </Select>
      ),
    },
    { id: "priority", header: "Priority", cell: (t) => <PriorityBadge priority={t.priority} /> },
    { id: "assignees", header: "Assignees", hideBelow: "lg", cell: (t) => <AvatarGroup people={t.assignees} max={3} /> },
    {
      id: "due",
      header: "Due",
      sortable: true,
      cell: (t) => <span className={cn("text-label", dueTone(t) === "overdue" ? "font-medium text-danger-soft-foreground" : "text-muted-foreground")}>{formatDate(t.dueDate, "short")}</span>,
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Tasks"
        description="Drag cards between columns to update status, or switch to the list for sorting and quick edits."
        actions={<Button onClick={() => openCreate()}><Plus /> New task</Button>}
      />

      <div className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput label="Search tasks" placeholder="Search tasks, projects or tags…" value={query} onChange={(v) => { setQuery(v); paged.reset() }} className="sm:max-w-sm" />
          <FilterTabs label="Change view" value={mode} onChange={(v) => setMode(v as Mode)} options={[{ value: "board", label: "Board" }, { value: "list", label: "List" }]} />
        </div>
        <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
          <FilterSelect label="Project" value={projectId} onValueChange={(v) => { setProjectId(v); paged.reset() }} options={[{ value: "all", label: "All" }, ...options.projects.map((p) => ({ value: p._id, label: p.name }))]} className="col-span-2 sm:col-span-1 sm:max-w-60" />
          <FilterSelect label="Assignee" value={assigneeId} onValueChange={(v) => { setAssigneeId(v); paged.reset() }} options={[{ value: "all", label: "Anyone" }, { value: "none", label: "Unassigned" }, ...options.assignees.map((a) => ({ value: a._id, label: a.name }))]} />
          <FilterSelect label="Priority" value={priority} onValueChange={(v) => { setPriority(v); paged.reset() }} options={[{ value: "all", label: "Any" }, ...TASK_PRIORITIES.map((p) => ({ value: p, label: priorityTone[p].label }))]} />
          <label className="col-span-2 flex items-center gap-2 text-label text-muted-foreground sm:col-span-1 sm:ml-auto">
            <Switch checked={showCancelled} onCheckedChange={setShowCancelled} aria-label="Show cancelled tasks" />
            Show cancelled
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={hasFilters ? SearchX : ListTodo}
          title={hasFilters ? "No tasks match your filters" : "No tasks yet"}
          description={hasFilters ? "Try a different search or clear the filters." : "Create a task to get the board moving."}
          action={hasFilters ? <Button variant="outline" onClick={clearFilters}>Clear filters</Button> : <Button onClick={() => openCreate()}><Plus /> New task</Button>}
        />
      ) : mode === "board" ? (
        <div className="space-y-5">
          <KanbanBoard tasks={tasks} setTasks={setTasks} visibleIds={visibleIds} onOpen={openEdit} onAdd={openCreate} />
          {blocked.length > 0 ? (
            <section aria-label="Blocked tasks" className="rounded-xl border border-destructive/25 bg-danger-soft/40 p-4">
              <h3 className="mb-3 flex items-center gap-2 text-card-title text-danger-soft-foreground"><OctagonAlert className="size-4" aria-hidden /> Blocked <span className="tabular text-meta font-medium">({blocked.length})</span></h3>
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {blocked.map((t) => (
                  <li key={t._id} className="flex min-w-0 flex-col gap-2">
                    <button type="button" onClick={() => openEdit(t)} className="rounded-lg text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"><TaskCardBody task={t} /></button>
                    <Button variant="outline" size="sm" onClick={() => setStatus(t._id, "in_progress")}>Unblock and resume</Button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {showCancelled && cancelled.length > 0 ? (
            <section aria-label="Cancelled tasks" className="rounded-xl border border-dashed p-4">
              <h3 className="mb-3 text-card-title text-muted-foreground">Cancelled ({cancelled.length})</h3>
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {cancelled.map((t) => (
                  <li key={t._id} className="opacity-70"><button type="button" onClick={() => openEdit(t)} className="w-full rounded-lg text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"><TaskCardBody task={t} /></button></li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : (
        <>
          <DataTable
            caption="Tasks"
            columns={columns}
            rows={paged.pageItems}
            getRowId={(t) => t._id}
            sort={sort}
            onSortChange={setSort}
            renderCard={(t) => (
              <div className="space-y-2">
                <button type="button" onClick={() => openEdit(t)} className="block w-full text-left"><TaskCardBody task={t} /></button>
                <Select value={t.status} onValueChange={(v) => setStatus(t._id, v as TaskStatus)}>
                  <SelectTrigger aria-label={`Status for ${t.title}`} className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{taskStatusTone[s].label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
          />
          <Pagination rangeStart={paged.rangeStart} rangeEnd={paged.rangeEnd} hasPrev={paged.hasPrev} hasNext={paged.hasNext} onPrev={paged.prev} onNext={paged.next} pageSize={paged.pageSize} onPageSizeChange={paged.setPageSize} />
        </>
      )}

      <TaskFormDialog
        open={dialogOpen || createFromQuery.open}
        onOpenChange={(o) => { setDialogOpen(o); if (!o) createFromQuery.setOpen(false) }}
        task={editing}
        defaultStatus={defaultStatus}
        options={options}
        currentUser={currentUser}
        onSave={save}
        onDelete={(id) => setPendingDelete(id)}
      />
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(o) => { if (!o) setPendingDelete(null) }}
        title="Delete this task?"
        description="The task is soft-deleted: hidden from boards and lists, not erased."
        confirmLabel="Delete task"
        destructive
        onConfirm={() => {
          setTasks((rows) => rows.filter((t) => t._id !== pendingDelete))
          setPendingDelete(null)
          setDialogOpen(false)
          createFromQuery.setOpen(false)
          toast.success("Task deleted")
        }}
      />
      <span className="sr-only" aria-live="polite">{filtered.length} tasks shown</span>
    </PageContainer>
  )
}
