"use client"

import {
  ArrowLeft, CalendarClock, CheckCheck, CirclePause, MoreHorizontal, PlayCircle, Plus, Trash2, Users as UsersIcon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { ActivityFeed } from "@/components/shared/activity-feed"
import { AvatarGroup } from "@/components/shared/avatar-group"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DataTable, type Column } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { ProgressBar } from "@/components/shared/progress-bar"
import { InvoiceStatusBadge, PriorityBadge, ProjectStatusBadge, TaskStatusBadge } from "@/components/shared/status-badges"
import { StatCard } from "@/components/shared/stat-card"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MOCK_NOW } from "@/config/mock"
import { daysFromNow, formatDate } from "@/lib/dates"
import { formatMinor } from "@/lib/money"
import { progressOf } from "@/lib/progress"
import { routes } from "@/lib/routes"
import { taskStatusTone } from "@/lib/status"
import { cn } from "@/lib/utils"
import type { ProjectStatus, TaskStatus } from "@/types/domain"
import type { ProjectDetail } from "@/services/projects"
import type { TaskView } from "@/types/views"

import { progressTone } from "./project-card"

const breakdownOrder: TaskStatus[] = ["done", "in_review", "in_progress", "todo", "blocked"]
const breakdownColor: Record<string, string> = { done: "bg-chart-3", in_review: "bg-chart-4", in_progress: "bg-chart-1", todo: "bg-chart-6", blocked: "bg-chart-5" }

function Schedule({ start, due }: { start: string | null; due: string | null }) {
  if (!start || !due) return <p className="text-label text-muted-foreground">No schedule set.</p>
  const total = new Date(due).getTime() - new Date(start).getTime()
  const elapsed = Math.min(100, Math.max(0, ((MOCK_NOW.getTime() - new Date(start).getTime()) / total) * 100))
  const daysLeft = daysFromNow(due)
  return (
    <div className="space-y-3">
      <div className="relative h-2 rounded-full bg-muted" role="img" aria-label={`${Math.round(elapsed)}% of the schedule has elapsed`}>
        <div className="h-full rounded-full bg-primary/30" style={{ width: `${elapsed}%` }} />
        <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary shadow-xs" style={{ left: `${elapsed}%` }} aria-hidden />
      </div>
      <div className="flex justify-between text-meta text-muted-foreground">
        <span>Start · {formatDate(start, "short")}</span>
        <span className="font-medium text-foreground">Today</span>
        <span>Due · {formatDate(due, "short")}</span>
      </div>
      <p className={cn("text-label", daysLeft < 0 ? "font-medium text-danger-soft-foreground" : "text-muted-foreground")}>
        {daysLeft < 0 ? `${Math.abs(daysLeft)} days past the deadline` : daysLeft === 0 ? "Due today" : `${daysLeft} days remaining`}
      </p>
    </div>
  )
}

export function ProjectDetailView({ detail }: { detail: ProjectDetail }) {
  const router = useRouter()
  const [status, setStatus] = useState<ProjectStatus>(detail.project.status)
  const [tasks, setTasks] = useState<TaskView[]>(detail.tasks)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const { project, invoices, activity } = detail

  const progress = useMemo(() => progressOf(tasks), [tasks])
  const live = { ...project, status, progress }
  const daysLeft = project.dueDate ? daysFromNow(project.dueDate) : null

  function changeStatus(next: ProjectStatus, message: string) {
    setStatus(next)
    toast.success(message)
  }

  function toggleTask(id: string, done: boolean) {
    setTasks((rows) => rows.map((t) => (t._id === id ? { ...t, status: done ? "done" : "todo" } : t)))
  }

  const taskColumns: Column<TaskView>[] = [
    {
      id: "title",
      header: "Task",
      cell: (t) => (
        <div className="flex min-w-0 items-center gap-3">
          <Checkbox checked={t.status === "done"} onCheckedChange={(v) => toggleTask(t._id, v === true)} aria-label={`Mark “${t.title}” as ${t.status === "done" ? "not done" : "done"}`} disabled={t.status === "cancelled"} />
          <span className={cn("truncate text-label font-medium", t.status === "done" && "text-muted-foreground line-through")}>{t.title}</span>
        </div>
      ),
    },
    { id: "status", header: "Status", cell: (t) => <TaskStatusBadge status={t.status} /> },
    { id: "priority", header: "Priority", hideBelow: "lg", cell: (t) => <PriorityBadge priority={t.priority} /> },
    { id: "assignees", header: "Assignees", cell: (t) => <AvatarGroup people={t.assignees} max={3} /> },
    { id: "due", header: "Due", cell: (t) => <span className="text-label text-muted-foreground">{formatDate(t.dueDate, "short")}</span> },
  ]

  return (
    <PageContainer>
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <Link href={routes.projects}><ArrowLeft /> All projects</Link>
        </Button>
      </div>
      <PageHeader
        eyebrow={
          <span className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={status} />
            {project.client ? <Link href={routes.client(project.client._id)} className="hover:text-primary hover:underline">{project.client.name}</Link> : <span>Internal project</span>}
          </span>
        }
        title={project.name}
        description={project.description ?? undefined}
        actions={
          <>
            <Button asChild variant="outline"><Link href={`${routes.tasks}?new=1`}><Plus /> Add task</Link></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Project actions"><MoreHorizontal /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {status !== "completed" ? <DropdownMenuItem onSelect={() => changeStatus("completed", "Project marked as completed")}><CheckCheck /> Mark as completed</DropdownMenuItem> : null}
                {status === "active" ? <DropdownMenuItem onSelect={() => changeStatus("on_hold", "Project put on hold")}><CirclePause /> Put on hold</DropdownMenuItem> : null}
                {status !== "active" ? <DropdownMenuItem onSelect={() => changeStatus("active", "Project reactivated")}><PlayCircle /> {status === "completed" ? "Reopen project" : "Set as active"}</DropdownMenuItem> : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDelete(true)}><Trash2 /> Delete project</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <section aria-label="Project summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Progress" value={`${progress.percent}%`} hint={`${progress.done} of ${progress.total} tasks done`} />
        <StatCard label="Open tasks" value={progress.open} tone="warning" hint={tasks.filter((t) => t.status === "blocked").length ? `${tasks.filter((t) => t.status === "blocked").length} blocked` : "Nothing blocked"} />
        <StatCard label={daysLeft !== null && daysLeft < 0 ? "Past deadline" : "Days remaining"} value={daysLeft === null ? "—" : Math.abs(daysLeft)} tone={daysLeft !== null && daysLeft < 0 && status !== "completed" ? "danger" : "success"} hint={`Due ${formatDate(project.dueDate, "medium")}`} />
        <StatCard label="Team" value={project.members.length} tone="neutral" hint="People on this project" />
      </section>

      <Tabs defaultValue="overview" className="gap-6">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <TabsList className="w-max">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks <span className="tabular text-meta text-muted-foreground">{tasks.length}</span></TabsTrigger>
            <TabsTrigger value="activity">Timeline &amp; activity</TabsTrigger>
            <TabsTrigger value="invoices">Invoices <span className="tabular text-meta text-muted-foreground">{invoices.length}</span></TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="grid gap-4 lg:gap-6 xl:grid-cols-3">
          <div className="grid min-w-0 gap-4 lg:gap-6 xl:col-span-2">
            <Card>
              <CardHeader><CardTitle>Project details</CardTitle></CardHeader>
              <CardContent>
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {[
                    ["Client", project.client ? <Link key="c" href={routes.client(project.client._id)} className="font-medium hover:text-primary hover:underline">{project.client.name}</Link> : "Internal"],
                    ["Status", <ProjectStatusBadge key="s" status={status} />],
                    ["Start date", formatDate(project.startDate, "long")],
                    ["Deadline", formatDate(project.dueDate, "long")],
                    ["Created by", project.createdByUser ? <span key="u" className="inline-flex items-center gap-2"><UserAvatar name={project.createdByUser.name} size="xs" />{project.createdByUser.name}</span> : "—"],
                    ["Created", formatDate(project.createdAt, "medium")],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="space-y-1">
                      <dt className="text-meta text-muted-foreground">{label}</dt>
                      <dd className="text-label">{value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Delivery progress</CardTitle>
                <CardDescription>{progress.done} of {progress.total} tasks completed</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <ProgressBar value={progress.percent} tone={progressTone(live)} label="Project progress" size="md" />
                <div className="flex h-2.5 overflow-hidden rounded-full bg-muted" role="img" aria-label="Task breakdown by status">
                  {breakdownOrder.map((s) => {
                    const n = tasks.filter((t) => t.status === s).length
                    return n ? <span key={s} className={breakdownColor[s]} style={{ width: `${(n / Math.max(1, tasks.filter((t) => t.status !== "cancelled").length)) * 100}%` }} /> : null
                  })}
                </div>
                <ul className="grid gap-2 text-label sm:grid-cols-2">
                  {breakdownOrder.map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <span className={cn("size-2.5 rounded-[3px]", breakdownColor[s])} aria-hidden />
                      <span className="flex-1 text-muted-foreground">{taskStatusTone[s].label}</span>
                      <span className="tabular font-medium">{tasks.filter((t) => t.status === s).length}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="grid min-w-0 content-start gap-4 lg:gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><CalendarClock className="size-4 text-muted-foreground" aria-hidden /> Schedule</CardTitle>
              </CardHeader>
              <CardContent><Schedule start={project.startDate} due={project.dueDate} /></CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><UsersIcon className="size-4 text-muted-foreground" aria-hidden /> Team</CardTitle>
                <CardDescription>{project.members.length} members</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {project.members.map((m) => (
                    <li key={m._id} className="flex items-center gap-3">
                      <UserAvatar name={m.name} image={m.image} size="md" />
                      <span className="min-w-0">
                        <span className="block truncate text-label font-medium">{m.name}</span>
                        <span className="block truncate text-meta text-muted-foreground">{m.email}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          {tasks.length === 0 ? (
            <EmptyState icon={CheckCheck} title="No tasks yet" description="Add tasks to start tracking progress on this project." action={<Button asChild><Link href={`${routes.tasks}?new=1`}><Plus /> Add task</Link></Button>} />
          ) : (
            <DataTable
              caption={`Tasks in ${project.name}`}
              columns={taskColumns}
              rows={tasks}
              getRowId={(t) => t._id}
              renderCard={(t) => (
                <Card className="gap-3 py-4">
                  <div className="flex items-start gap-3 px-4">
                    <Checkbox className="mt-0.5" checked={t.status === "done"} onCheckedChange={(v) => toggleTask(t._id, v === true)} aria-label={`Mark “${t.title}” as done`} disabled={t.status === "cancelled"} />
                    <span className={cn("flex-1 text-label font-medium", t.status === "done" && "text-muted-foreground line-through")}>{t.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 px-4">
                    <TaskStatusBadge status={t.status} /><PriorityBadge priority={t.priority} />
                    <span className="ml-auto text-meta text-muted-foreground">{formatDate(t.dueDate, "short")}</span>
                  </div>
                </Card>
              )}
            />
          )}
        </TabsContent>

        <TabsContent value="activity" className="grid gap-4 lg:gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader><CardTitle>Activity</CardTitle><CardDescription>Changes to this project and its tasks</CardDescription></CardHeader>
            <CardContent>
              {activity.length === 0 ? <p className="py-6 text-center text-label text-muted-foreground">No activity recorded yet.</p> : <ActivityFeed items={activity} hrefFor={(log) => (log.entityType === "project" ? routes.project(project.slug) : undefined)} />}
            </CardContent>
          </Card>
          <Card className="content-start">
            <CardHeader><CardTitle>Schedule</CardTitle></CardHeader>
            <CardContent><Schedule start={project.startDate} due={project.dueDate} /></CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-3">
          {invoices.length === 0 ? (
            <EmptyState icon={CheckCheck} title="No invoices for this project" description="Invoices linked to this project will appear here." action={<Button asChild variant="outline"><Link href={`${routes.invoices}?new=1`}>Create invoice</Link></Button>} />
          ) : (
            <ul className="grid gap-3">
              {invoices.map((inv) => (
                <li key={inv._id}>
                  <Link href={routes.invoice(inv._id)} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-card p-4 shadow-xs transition-colors hover:bg-accent/50">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-label font-medium">{inv.number ?? "Draft invoice"}</span>
                      <span className="text-meta text-muted-foreground">Due {formatDate(inv.dueDate, "medium")}</span>
                    </span>
                    <span className="tabular text-label font-medium">{formatMinor(inv.totalMinor, inv.currency)}</span>
                    <InvoiceStatusBadge status={inv.status} partial={inv.isPartiallyPaid} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this project?"
        description="The project and its tasks are soft-deleted (hidden, not erased). Invoices linked to it are kept."
        confirmLabel="Delete project"
        destructive
        onConfirm={() => {
          toast.success(`“${project.name}” deleted`, { description: "Demo data: nothing was changed on a server." })
          router.push(routes.projects)
        }}
      />
    </PageContainer>
  )
}
